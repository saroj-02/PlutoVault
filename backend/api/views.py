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
    UploadedDocumentSerializer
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

    permission_classes = [
        IsAuthenticated
    ]

    parser_classes = (
        MultiPartParser,
        FormParser
    )

    # --------------------------------------------------------
    # CLEAN LINES
    # --------------------------------------------------------

    @staticmethod
    def _clean_lines(lines):

        cleaned = []

        for line in lines:

            if line is None:
                continue

            line = str(line).strip()

            if not line:
                continue

            cleaned.append(line)

        return cleaned

    # --------------------------------------------------------
    # REMOVE DUPLICATES FROM EXTRACTED FILE
    # --------------------------------------------------------

    @staticmethod
    def _remove_duplicate_names(names):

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

    # --------------------------------------------------------
    # EXTRACT LINES
    # --------------------------------------------------------

    def _extract_lines(
        self,
        file_path,
        ext
    ):

        # ----------------------------------------------------
        # PDF
        # ----------------------------------------------------

        if ext == '.pdf':

            doc = pymupdf.open(
                file_path
            )

            try:

                lines = (
                    line
                    for page in doc
                    for line in (
                        page.get_text()
                        .splitlines()
                    )
                )

                return self._clean_lines(
                    lines
                )

            finally:

                doc.close()

        # ----------------------------------------------------
        # TXT
        # ----------------------------------------------------

        if ext == '.txt':

            with open(
                file_path,
                'r',
                encoding='utf-8'
            ) as file:

                return self._clean_lines(
                    file.read().splitlines()
                )

        # ----------------------------------------------------
        # DOCX
        # ----------------------------------------------------

        if ext == '.docx':

            document = Document(
                file_path
            )

            lines = []

            for paragraph in document.paragraphs:

                lines.extend(
                    paragraph.text.splitlines()
                )

            for table in document.tables:

                for row in table.rows:

                    for cell in row.cells:

                        lines.append(
                            cell.text
                        )

            return self._clean_lines(
                lines
            )

        # ----------------------------------------------------
        # XLSX / XLSM
        # ----------------------------------------------------

        if ext in {
            '.xlsx',
            '.xlsm'
        }:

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

                                values.append(
                                    str(value)
                                )

                return self._clean_lines(
                    values
                )

            finally:

                workbook.close()

        raise ValueError(
            'Unsupported file format. '
            'Only PDF, TXT, DOCX, XLSX, '
            'and XLSM are allowed.'
        )

    # --------------------------------------------------------
    # POST
    # --------------------------------------------------------

    def post(
        self,
        request,
        *args,
        **kwargs
    ):

        serializer = UploadedDocumentSerializer(
            data=request.data
        )

        # ----------------------------------------------------
        # VALIDATE FILE
        # ----------------------------------------------------

        if not serializer.is_valid():

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        # ----------------------------------------------------
        # SAVE DOCUMENT
        # ----------------------------------------------------

        document = serializer.save(
            user=request.user
        )

        file_path = document.file.path

        ext = os.path.splitext(
            file_path
        )[1].lower()

        # ----------------------------------------------------
        # EXTRACT
        # ----------------------------------------------------

        try:

            extracted_names = (
                self._extract_lines(
                    file_path,
                    ext
                )
            )

        except Exception as error:

            return Response(
                {
                    'error':
                        f'Failed to extract text: {str(error)}'
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # ----------------------------------------------------
        # REMOVE DUPLICATES INSIDE FILE
        # ----------------------------------------------------

        unique_names = (
            self._remove_duplicate_names(
                extracted_names
            )
        )

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        return Response(
            {
                'message':
                    'File uploaded and processed successfully',

                'document_id':
                    document.id,

                'extracted_text':
                    '\n'.join(unique_names),

                'extracted_names':
                    unique_names,

                'total_extracted':
                    len(extracted_names),

                'unique_extracted':
                    len(unique_names)
            },
            status=status.HTTP_201_CREATED
        )


# ============================================================
# BULK IMPORT FROM DOCUMENT
# ============================================================

class BulkEntertainmentImportView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        *args,
        **kwargs
    ):

        # ----------------------------------------------------
        # GET CATEGORY
        # ----------------------------------------------------

        category = request.data.get(
            'category'
        )

        # ----------------------------------------------------
        # GET NAMES
        # ----------------------------------------------------

        names = request.data.get(
            'names',
            []
        )

        # ----------------------------------------------------
        # VALIDATE CATEGORY
        # ----------------------------------------------------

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

        # ----------------------------------------------------
        # VALIDATE NAMES
        # ----------------------------------------------------

        if not isinstance(names, list):

            return Response(
                {
                    'error':
                        'names must be an array.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ----------------------------------------------------
        # CLEAN + DEDUPLICATE FILE NAMES
        # ----------------------------------------------------

        unique_names = []

        seen = set()

        for name in names:

            if name is None:
                continue

            clean_name = str(name).strip()

            if not clean_name:
                continue

            normalized = (
                clean_name.casefold()
            )

            if normalized in seen:
                continue

            seen.add(normalized)

            unique_names.append(
                clean_name
            )

        # ----------------------------------------------------
        # CHECK EXISTING DATABASE ITEMS
        # ----------------------------------------------------

        existing_items = (
            Entertainment.objects
            .filter(
                user=request.user,
                category=category
            )
        )

        existing_map = {
            item.title.casefold():
                item.title
            for item in existing_items
        }

        # ----------------------------------------------------
        # SEPARATE DUPLICATES
        # ----------------------------------------------------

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

        # ----------------------------------------------------
        # CREATE NEW ITEMS
        # ----------------------------------------------------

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

                added.append({
                    'id': item.id,
                    'title': item.title
                })

            except IntegrityError:

                # This protects against a race condition where
                # another request creates the same item between
                # our duplicate check and database insertion.

                duplicates.append(name)

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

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