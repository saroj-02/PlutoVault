from rest_framework import (
    viewsets,
    generics,
    status
)

from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated
)

from rest_framework.views import APIView

from rest_framework.parsers import (
    MultiPartParser,
    FormParser
)

from rest_framework_simplejwt.views import (
    TokenObtainPairView
)

from django.contrib.auth import get_user_model

from django.db import IntegrityError

from .models import (
    Entertainment,
    UploadedDocument
)

from .serializers import (
    UserSerializer,
    CustomTokenObtainPairSerializer,
    EntertainmentSerializer,
)

import pymupdf
import os

from docx import Document

from openpyxl import load_workbook


User = get_user_model()


# ============================================================
# REGISTER
# ============================================================

class RegisterView(
    generics.CreateAPIView
):

    queryset = User.objects.all()

    permission_classes = (
        AllowAny,
    )

    serializer_class = UserSerializer


# ============================================================
# LOGIN
# ============================================================

class CustomTokenObtainPairView(
    TokenObtainPairView
):

    serializer_class = (
        CustomTokenObtainPairSerializer
    )


# ============================================================
# ENTERTAINMENT
# ============================================================

class EntertainmentViewSet(
    viewsets.ModelViewSet
):

    serializer_class = EntertainmentSerializer

    permission_classes = [
        IsAuthenticated
    ]

    # --------------------------------------------------------
    # GET USER'S ENTERTAINMENT
    # --------------------------------------------------------

    def get_queryset(self):

        request: Request = self.request

        queryset = Entertainment.objects.filter(
            user=request.user
        )

        # ----------------------------------------------------
        # FILTER CATEGORY
        # ----------------------------------------------------

        category = request.query_params.get(
            'category',
            None
        )

        # ----------------------------------------------------
        # FILTER STATUS
        # ----------------------------------------------------

        item_status = request.query_params.get(
            'status',
            None
        )

        # ----------------------------------------------------
        # SEARCH
        # ----------------------------------------------------

        search = request.query_params.get(
            'search',
            None
        )

        if category:
            queryset = queryset.filter(
                category=category
            )

        if item_status:
            queryset = queryset.filter(
                status=item_status
            )

        if search:
            queryset = queryset.filter(
                title__icontains=search
            )

        return queryset

    # --------------------------------------------------------
    # CREATE
    # --------------------------------------------------------

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )


# ============================================================
# DOCUMENT UPLOAD
# ============================================================

class DocumentUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    @staticmethod
    def _clean_lines(lines):
        return [
            str(line).strip()
            for line in lines
            if line is not None and str(line).strip()
        ]

    def _extract_lines(self, file_path, ext):
        if ext == '.pdf':
            doc = pymupdf.open(file_path)

            try:
                return self._clean_lines(
                    line
                    for page in doc
                    for line in page.get_text().splitlines()
                )
            finally:
                doc.close()

        if ext == '.txt':
            with open(
                file_path,
                'r',
                encoding='utf-8',
                errors='replace'
            ) as file:
                return self._clean_lines(
                    file.read().splitlines()
                )

        if ext == '.docx':
            document = Document(file_path)

            lines = []

            for paragraph in document.paragraphs:
                lines.extend(
                    paragraph.text.splitlines()
                )

            for table in document.tables:
                for row in table.rows:
                    for cell in row.cells:
                        lines.append(cell.text)

            return self._clean_lines(lines)

        if ext in {'.xlsx', '.xlsm'}:
            workbook = load_workbook(
                file_path,
                read_only=True,
                data_only=True
            )

            try:
                values = []

                for sheet in workbook.worksheets:
                    for row in sheet.iter_rows(
                        values_only=True
                    ):
                        for value in row:
                            if value is not None:
                                values.append(str(value))

                return self._clean_lines(values)

            finally:
                workbook.close()

        raise ValueError(
            'Unsupported file format. '
            'Only PDF, TXT, DOCX, XLSX, and XLSM are allowed.'
        )

    @staticmethod
    def _remove_duplicates(names):
        unique_names = []
        seen = set()

        for name in names:
            clean_name = str(name).strip()

            if not clean_name:
                continue

            normalized = clean_name.casefold()

            if normalized in seen:
                continue

            seen.add(normalized)
            unique_names.append(clean_name)

        return unique_names

    def post(self, request, *args, **kwargs):

        uploaded_file = request.FILES.get('file')

        if not uploaded_file:
            return Response(
                {
                    'error': 'No file was uploaded.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        filename = uploaded_file.name
        ext = os.path.splitext(filename)[1].lower()

        allowed_extensions = {
            '.pdf',
            '.txt',
            '.docx',
            '.xlsx',
            '.xlsm',
        }

        if ext not in allowed_extensions:
            return Response(
                {
                    'error': (
                        'Unsupported file format. '
                        'Only PDF, TXT, DOCX, XLSX, '
                        'and XLSM are allowed.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        temp_path = None

        try:
            # --------------------------------------------------
            # CREATE TEMPORARY FILE
            # --------------------------------------------------

            import tempfile

            suffix = ext or '.tmp'

            with tempfile.NamedTemporaryFile(
                delete=False,
                suffix=suffix
            ) as temp_file:

                for chunk in uploaded_file.chunks():
                    temp_file.write(chunk)

                temp_path = temp_file.name

            # --------------------------------------------------
            # EXTRACT CONTENT
            # --------------------------------------------------

            extracted_names = self._extract_lines(
                temp_path,
                ext
            )

            # --------------------------------------------------
            # REMOVE DUPLICATES
            # --------------------------------------------------

            unique_names = self._remove_duplicates(
                extracted_names
            )

            # --------------------------------------------------
            # RESPONSE
            # --------------------------------------------------

            return Response(
                {
                    'message':
                        'File uploaded and processed successfully',

                    'filename':
                        filename,

                    'extracted_text':
                        '\n'.join(unique_names),

                    'extracted_names':
                        unique_names,

                    'total_extracted':
                        len(extracted_names),

                    'unique_extracted':
                        len(unique_names),
                },
                status=status.HTTP_201_CREATED
            )

        except Exception as error:

            import traceback

            print(
                'DOCUMENT UPLOAD ERROR:',
                str(error)
            )

            traceback.print_exc()

            return Response(
                {
                    'error':
                        f'Failed to process file: {str(error)}'
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        finally:

            # --------------------------------------------------
            # CLEAN TEMP FILE
            # --------------------------------------------------

            if temp_path and os.path.exists(temp_path):

                try:
                    os.remove(temp_path)

                except Exception as cleanup_error:

                    print(
                        'TEMP FILE CLEANUP ERROR:',
                        str(cleanup_error)
                    )

# ============================================================
# BULK IMPORT FROM DOCUMENT
# ============================================================

class BulkEntertainmentImportView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request, *args, **kwargs):

        try:
            # ------------------------------------------------
            # GET CATEGORY
            # ------------------------------------------------

            category = request.data.get('category')

            valid_categories = {
                'Movie',
                'Series',
                'Anime'
            }

            if category not in valid_categories:
                return Response(
                    {
                        'error':
                            'Invalid category. '
                            'Choose Movie, Series, or Anime.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ------------------------------------------------
            # GET NAMES
            # ------------------------------------------------

            names = request.data.get('names', [])

            if not isinstance(names, list):
                return Response(
                    {
                        'error':
                            'names must be an array.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ------------------------------------------------
            # CLEAN + DEDUPLICATE
            # ------------------------------------------------

            unique_names = []
            seen = set()

            for name in names:

                if name is None:
                    continue

                clean_name = str(name).strip()

                if not clean_name:
                    continue

                # Protect database title length
                clean_name = clean_name[:255]

                normalized = clean_name.casefold()

                if normalized in seen:
                    continue

                seen.add(normalized)
                unique_names.append(clean_name)

            if not unique_names:
                return Response(
                    {
                        'error':
                            'No valid names were provided.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ------------------------------------------------
            # GET EXISTING ITEMS
            # ------------------------------------------------

            existing_items = (
                Entertainment.objects
                .filter(
                    user=request.user,
                    category=category
                )
            )

            existing_map = {}

            for item in existing_items:

                if item.title:
                    existing_map[
                        item.title.strip().casefold()
                    ] = item.title

            # ------------------------------------------------
            # SEPARATE DUPLICATES
            # ------------------------------------------------

            duplicates = []
            new_names = []

            for name in unique_names:

                normalized = name.casefold()

                if normalized in existing_map:

                    duplicates.append(
                        existing_map[normalized]
                    )

                else:

                    new_names.append(name)

            # ------------------------------------------------
            # CREATE NEW ITEMS
            # ------------------------------------------------

            added = []
            failed = []

            for name in new_names:

                try:

                    item = Entertainment.objects.create(
                        user=request.user,
                        title=name,
                        category=category,
                        status='New'
                    )

                    # IMPORTANT:
                    # Convert MongoDB ObjectId to string
                    # before returning JSON.

                    added.append(
                        {
                            'id': str(item.id),
                            'title': item.title
                        }
                    )

                except IntegrityError:

                    duplicates.append(name)

                except Exception as error:

                    failed.append(
                        {
                            'title': name,
                            'error': str(error)
                        }
                    )

            # ------------------------------------------------
            # RESPONSE
            # ------------------------------------------------

            return Response(
                {
                    'message':
                        'Import completed.',

                    'category':
                        category,

                    'added':
                        added,

                    'added_count':
                        len(added),

                    'duplicates':
                        duplicates,

                    'duplicate_count':
                        len(duplicates),

                    'failed':
                        failed,

                    'failed_count':
                        len(failed),

                    'total_received':
                        len(names),

                    'unique_received':
                        len(unique_names)
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:

            # ------------------------------------------------
            # UNEXPECTED ERROR
            # ------------------------------------------------

            import traceback

            print(
                'BULK IMPORT ERROR:',
                str(error)
            )

            traceback.print_exc()

            return Response(
                {
                    'error':
                        f'Bulk import failed: {str(error)}'
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

# ============================================================
# DASHBOARD STATS
# ============================================================

class DashboardStatsView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request
    ):

        user = request.user

        base_query = Entertainment.objects.filter(
            user=user
        )

        stats = {

            'total_movies':
                base_query
                .filter(category='Movie')
                .count(),

            'total_series':
                base_query
                .filter(category='Series')
                .count(),

            'total_anime':
                base_query
                .filter(category='Anime')
                .count(),

            'completed':
                base_query
                .filter(status='Completed')
                .count(),

            'in_progress':
                base_query
                .filter(status='In Progress')
                .count(),

            'new':
                base_query
                .filter(status='New')
                .count(),

            'total_items':
                base_query.count()
        }

        return Response(stats)