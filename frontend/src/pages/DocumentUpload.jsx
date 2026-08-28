import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Film,
  Tv,
  Sparkles,
  Plus,
  Copy,
  Info,
} from 'lucide-react';
import api from '../services/api';

const ACCEPTED = '.pdf,.txt,.docx,.xlsx,.xlsm';

const CATEGORIES = [
  {
    id: 'Movie',
    label: 'Movies',
    description: 'Add extracted names to your Movies collection',
    icon: Film,
  },
  {
    id: 'Series',
    label: 'Series',
    description: 'Add extracted names to your Series collection',
    icon: Tv,
  },
  {
    id: 'Anime',
    label: 'Anime',
    description: 'Add extracted names to your Anime collection',
    icon: Sparkles,
  },
];

const DocumentUpload = () => {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [processingMessage, setProcessingMessage] =
  useState('');

  const [result, setResult] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [addResult, setAddResult] = useState(null);

  const [popup, setPopup] = useState(null);

  const inputRef = useRef(null);

  // =========================================================
  // SELECT FILE
  // =========================================================

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    const extension = selectedFile.name
      .split('.')
      .pop()
      .toLowerCase();

    const allowedExtensions = [
      'pdf',
      'txt',
      'docx',
      'xlsx',
      'xlsm',
    ];

    if (!allowedExtensions.includes(extension)) {
      setPopup({
        type: 'error',
        title: 'Unsupported File',
        message:
          'Only PDF, TXT, DOCX, XLSX, and XLSM files are supported.',
      });

      return;
    }

    setFile(selectedFile);
    setResult(null);
    setAddResult(null);
    setSelectedCategory(null);
  };

  // =========================================================
  // DRAG & DROP
  // =========================================================

  const handleDrop = (event) => {
    event.preventDefault();
    setDragOver(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      selectFile(droppedFile);
    }
  };

  // =========================================================
  // UPLOAD DOCUMENT
  // =========================================================

  const handleUpload = async () => {
  if (!file) return;

  setUploading(true);
  setResult(null);
  setAddResult(null);
  setSelectedCategory(null);

  setProcessingMessage(
    `Processing "${file.name}". Extraction time depends on the file size and format. Please wait...`
  );

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await api.post(
      'upload/',
      formData
    );

    setResult({
      success: true,
      text: response.data.extracted_text || '',
      names: response.data.extracted_names || [],
      documentId: response.data.document_id || null,
    });

    setProcessingMessage('');

    setFile(null);

    if (inputRef.current) {
      inputRef.current.value = '';
    }

  } catch (error) {

    console.error(
      'Document upload error:',
      error
    );

    setProcessingMessage('');

    setResult({
      success: false,
      error:
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Upload and extraction failed. Please try again.',
    });

  } finally {
    setUploading(false);
  }
};

  // =========================================================
  // REMOVE FILE
  // =========================================================

  const removeFile = (event) => {
    event.stopPropagation();

    setFile(null);
    setResult(null);
    setAddResult(null);
    setSelectedCategory(null);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  // =========================================================
  // GET CLEAN NAMES
  // =========================================================

  const getCleanNames = () => {
    if (!result?.names || !Array.isArray(result.names)) {
      return [];
    }

    return result.names
      .map((name) => String(name).trim())
      .filter((name) => name.length > 0);
  };

  // =========================================================
  // SELECT CATEGORY
  // =========================================================

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setAddResult(null);
  };

  // =========================================================
  // CATEGORY LABEL
  // =========================================================

  const getSelectedCategoryLabel = () => {
    return (
      CATEGORIES.find(
        (category) => category.id === selectedCategory
      )?.label || ''
    );
  };

  // =========================================================
  // BULK IMPORT
  // =========================================================

  const handleAddToCategory = async () => {
    if (!selectedCategory) {
      setPopup({
        type: 'error',
        title: 'Select a Category',
        message:
          'Please select Movies, Series, or Anime first.',
      });

      return;
    }

    const names = getCleanNames();

    if (names.length === 0) {
      setPopup({
        type: 'error',
        title: 'Nothing to Add',
        message:
          'No names were extracted from this document.',
      });

      return;
    }

    setAdding(true);
    setAddResult(null);

    try {
      const response = await api.post(
        'entertainment/bulk-import/',
        {
          category: selectedCategory,
          names,
        }
      );

      const data = response.data;

      const addedCount = data.added_count || 0;
      const duplicateCount = data.duplicate_count || 0;

      setAddResult({
        success: true,
        addedCount,
        duplicateCount,
        duplicates: data.duplicates || [],
        failedCount: data.failed_count || 0,
        failed: data.failed || [],
      });

      // -------------------------------------------------------
      // ALL DUPLICATES
      // -------------------------------------------------------

      if (duplicateCount > 0 && addedCount === 0) {
        setPopup({
          type: 'duplicate',
          title: 'Already Added',
          message:
            'All extracted names already exist in this category.',
          duplicates: data.duplicates || [],
        });

        return;
      }

      // -------------------------------------------------------
      // SOME ADDED + SOME DUPLICATES
      // -------------------------------------------------------

      if (duplicateCount > 0 && addedCount > 0) {
        setPopup({
          type: 'partial',
          title: 'Import Completed',
          message:
            `${addedCount} item(s) added and ` +
            `${duplicateCount} duplicate(s) skipped.`,
          duplicates: data.duplicates || [],
        });

        return;
      }

      // -------------------------------------------------------
      // ALL ADDED
      // -------------------------------------------------------

      if (addedCount > 0) {
        setPopup({
          type: 'success',
          title: 'Import Successful',
          message:
            `${addedCount} item(s) successfully added to ` +
            `${getSelectedCategoryLabel()}.`,
        });

        return;
      }

      // -------------------------------------------------------
      // NOTHING
      // -------------------------------------------------------

      setPopup({
        type: 'info',
        title: 'Nothing Added',
        message:
          'There were no new items to add.',
      });
    } catch (error) {
      console.error('Bulk import error:', error);

      const duplicate =
        error.response?.data?.duplicate;

      if (duplicate) {
        setPopup({
          type: 'duplicate',
          title: 'Already Exists',
          message: duplicate.message,
          duplicates: [duplicate.title],
        });
      } else {
        setPopup({
          type: 'error',
          title: 'Import Failed',
          message:
            error.response?.data?.error ||
            error.response?.data?.detail ||
            'Failed to import the items.',
        });
      }
    } finally {
      setAdding(false);
    }
  };

  // =========================================================
  // POPUP ICON
  // =========================================================

  const getPopupIcon = () => {
    if (!popup) return null;

    switch (popup.type) {
      case 'success':
        return (
          <CheckCircle2 className="w-7 h-7 text-green-400" />
        );

      case 'partial':
        return (
          <CheckCircle2 className="w-7 h-7 text-yellow-400" />
        );

      case 'duplicate':
        return (
          <Copy className="w-7 h-7 text-yellow-400" />
        );

      case 'info':
        return (
          <Info className="w-7 h-7 text-blue-400" />
        );

      default:
        return (
          <AlertCircle className="w-7 h-7 text-red-400" />
        );
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <>
      <div className="space-y-8 max-md:space-y-6 max-w-3xl mx-auto w-full">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div>
          <h1 className="text-3xl max-md:text-2xl font-bold text-white mb-2">
            Document Upload
          </h1>

          <p className="text-gray-400">
            Upload a document or spreadsheet to extract names
            and add them directly to Movies, Series, or Anime.
          </p>
        </div>

        {/* =====================================================
            DROP ZONE
        ====================================================== */}

        <motion.div
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          animate={{
            scale: dragOver ? 1.01 : 1,
          }}
          transition={{
            duration: 0.2,
          }}
          className={`
            relative
            flex
            flex-col
            items-center
            justify-center
            gap-4
            p-12
            max-md:p-8
            max-md:min-h-56
            rounded-2xl
            border-2
            border-dashed
            cursor-pointer
            transition-all
            duration-200
            ${
              dragOver
                ? 'border-primary bg-primary/10'
                : file
                ? 'border-green-500/50 bg-green-500/5'
                : 'border-white/10 bg-surface/30 hover:border-white/20 hover:bg-surface/40'
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            className="hidden"
            onChange={(event) =>
              selectFile(event.target.files?.[0])
            }
          />

          {file ? (
            <>
              <motion.div
                initial={{
                  scale: 0.8,
                  opacity: 0,
                }}
                animate={{
                  scale: 1,
                  opacity: 1,
                }}
                className="
                  p-4
                  rounded-2xl
                  bg-green-500/10
                  border
                  border-green-500/20
                "
              >
                <FileText className="w-10 h-10 text-green-400" />
              </motion.div>

              <div className="text-center">
                <p className="text-white font-semibold break-all max-w-[80vw]">
                  {file.name}
                </p>

                <p className="text-gray-500 text-sm mt-1">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <button
                type="button"
                onClick={removeFile}
                className="
                  absolute
                  top-4
                  right-4
                  p-1.5
                  rounded-lg
                  hover:bg-white/10
                  text-gray-500
                  hover:text-white
                  transition-colors
                "
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <motion.div
                animate={
                  dragOver
                    ? {
                        y: [-3, 3, -3],
                      }
                    : {
                        y: 0,
                      }
                }
                transition={{
                  duration: 1.5,
                  repeat: dragOver ? Infinity : 0,
                }}
                className="
                  p-4
                  rounded-2xl
                  bg-primary/10
                  border
                  border-primary/20
                "
              >
                <Upload className="w-10 h-10 text-primary" />
              </motion.div>

              <div className="text-center">
                <p className="text-white font-semibold">
                  {dragOver
                    ? 'Drop it here!'
                    : 'Drag & drop or click to browse'}
                </p>

                <p className="text-gray-500 text-sm mt-1">
                  Supports PDF, TXT, DOCX, XLSX, and XLSM files
                </p>
              </div>
            </>
          )}
        </motion.div>

        <AnimatePresence>
  {uploading && (
    <motion.div
      initial={{
        opacity: 0,
        y: 8
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      exit={{
        opacity: 0,
        y: -8
      }}
      className="
        rounded-xl
        border
        border-primary/20
        bg-primary/5
        p-4
        text-sm
        text-gray-300
      "
    >
      <div className="flex items-start gap-3">

        <Loader2
          className="
            w-5
            h-5
            text-primary
            animate-spin
            shrink-0
            mt-0.5
          "
        />

        <div>

          <p className="text-white font-medium">
            Extracting file content...
          </p>

          <p className="text-gray-400 mt-1 leading-relaxed">
            Extraction time depends on the uploaded
            file size, number of pages, and file format.
            Large files may take longer. Please keep
            this page open until processing finishes.
          </p>

        </div>

      </div>
    </motion.div>
  )}
</AnimatePresence>

        {/* =====================================================
            UPLOAD BUTTON
        ====================================================== */}

        <AnimatePresence>
          {file && (
            <motion.div
              initial={{
                opacity: 0,
                y: -8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
            >
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="
                  w-full
                  py-3
                  rounded-xl
                  bg-gradient-to-r
                  from-primary
                  to-secondary
                  text-white
                  font-semibold
                  hover:opacity-90
                  transition-opacity
                  disabled:opacity-50
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload &amp; Extract Text
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =====================================================
            EXTRACTION RESULT
        ====================================================== */}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              className={`
                glass-card
                rounded-2xl
                p-6
                ${
                  result.success
                    ? 'border-green-500/20'
                    : 'border-red-500/20'
                }
              `}
            >
              {result.success ? (
                <>
                  {/* RESULT HEADER */}

                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />

                    <div>
                      <h3 className="text-white font-semibold">
                        Extracted Names
                      </h3>

                      <p className="text-gray-500 text-sm">
                        {getCleanNames().length}{' '}
                        {getCleanNames().length === 1
                          ? 'name'
                          : 'names'}{' '}
                        found
                      </p>
                    </div>
                  </div>

                  {/* EXTRACTED NAMES */}

                  {getCleanNames().length > 0 ? (
                    <ol
                      className="
                        text-gray-300
                        text-sm
                        bg-black/30
                        rounded-xl
                        p-4
                        max-h-80
                        overflow-y-auto
                        border
                        border-white/5
                        list-decimal
                        list-inside
                        space-y-1
                      "
                    >
                      {getCleanNames().map(
                        (name, index) => (
                          <motion.li
                            key={`${name}-${index}`}
                            initial={{
                              opacity: 0,
                              x: -5,
                            }}
                            animate={{
                              opacity: 1,
                              x: 0,
                            }}
                            transition={{
                              delay: Math.min(
                                index * 0.02,
                                0.5
                              ),
                            }}
                            className="
                              hover:text-white
                              transition-colors
                              break-words
                            "
                          >
                            {name}
                          </motion.li>
                        )
                      )}
                    </ol>
                  ) : (
                    <p
                      className="
                        text-gray-400
                        bg-black/30
                        rounded-xl
                        p-4
                        border
                        border-white/5
                      "
                    >
                      No names were found in this document.
                    </p>
                  )}

                  {/* CATEGORY SECTION */}

                  {getCleanNames().length > 0 && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 10,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay: 0.1,
                      }}
                      className="mt-7"
                    >
                      <h3 className="text-white font-semibold text-lg">
                        Where do you want to add them?
                      </h3>

                      <p className="text-gray-500 text-sm mt-1">
                        Select a category.
                      </p>

                      {/* CATEGORY CARDS */}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 max-md:gap-2">
                        {CATEGORIES.map((category) => {
                          const Icon = category.icon;

                          const selected =
                            selectedCategory === category.id;

                          return (
                            <motion.button
                              key={category.id}
                              type="button"
                              whileHover={{
                                y: -3,
                              }}
                              whileTap={{
                                scale: 0.98,
                              }}
                              onClick={() =>
                                handleCategorySelect(
                                  category.id
                                )
                              }
                              className={`
                                relative
                                text-left
                                p-4
                                rounded-xl
                                border
                                transition-all
                                duration-200
                                ${
                                  selected
                                    ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                                    : 'border-white/10 bg-black/20 hover:border-white/20 hover:bg-white/5'
                                }
                              `}
                            >
                              {selected && (
                                <motion.div
                                  initial={{
                                    scale: 0,
                                    opacity: 0,
                                  }}
                                  animate={{
                                    scale: 1,
                                    opacity: 1,
                                  }}
                                  className="
                                    absolute
                                    top-2
                                    right-2
                                    w-5
                                    h-5
                                    rounded-full
                                    bg-primary
                                    flex
                                    items-center
                                    justify-center
                                  "
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                </motion.div>
                              )}

                              <div
                                className={`
                                  w-11
                                  h-11
                                  rounded-xl
                                  flex
                                  items-center
                                  justify-center
                                  mb-3
                                  ${
                                    selected
                                      ? 'bg-primary/20'
                                      : 'bg-white/5'
                                  }
                                `}
                              >
                                <Icon
                                  className={`
                                    w-5
                                    h-5
                                    ${
                                      selected
                                        ? 'text-primary'
                                        : 'text-gray-400'
                                    }
                                  `}
                                />
                              </div>

                              <p className="text-white font-semibold">
                                {category.label}
                              </p>

                              <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                                {category.description}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>

                      {/* SELECTED CATEGORY INFO */}

                      <AnimatePresence>
                        {selectedCategory && (
                          <motion.div
                            initial={{
                              opacity: 0,
                              y: -5,
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                            }}
                            exit={{
                              opacity: 0,
                              y: -5,
                            }}
                            className="
                              mt-4
                              px-4
                              py-3
                              rounded-xl
                              bg-primary/5
                              border
                              border-primary/10
                            "
                          >
                            <p className="text-gray-300 text-sm">
                              You selected{' '}
                              <span className="text-primary font-semibold">
                                {getSelectedCategoryLabel()}
                              </span>
                              . All new items will be added
                              with status{' '}
                              <span className="text-white font-medium">
                                New
                              </span>
                              .
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <AnimatePresence>
  {selectedCategory && !adding && (
    <motion.div
      initial={{
        opacity: 0,
        y: -5
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      exit={{
        opacity: 0,
        y: -5
      }}
      className="
        mt-4
        px-4
        py-3
        rounded-xl
        bg-blue-500/5
        border
        border-blue-500/10
      "
    >
      <p className="text-gray-300 text-sm">
        <span className="text-blue-400 font-medium">
          Import time notice:
        </span>{' '}
        Adding a large number of items may take some
        time. PlutoVault checks existing items and
        skips duplicates automatically.
      </p>
    </motion.div>
  )}
</AnimatePresence>
                      {/* ADD BUTTON */}

                      <AnimatePresence>
                        {selectedCategory && (
                          <motion.div
                            initial={{
                              opacity: 0,
                              height: 0,
                              y: -5,
                            }}
                            animate={{
                              opacity: 1,
                              height: 'auto',
                              y: 0,
                            }}
                            exit={{
                              opacity: 0,
                              height: 0,
                              y: -5,
                            }}
                            className="mt-4"
                          >
                            <button
                              type="button"
                              onClick={handleAddToCategory}
                              disabled={adding}
                              className="
                                w-full
                                py-3
                                rounded-xl
                                bg-gradient-to-r
                                from-primary
                                to-secondary
                                text-white
                                font-semibold
                                hover:opacity-90
                                transition-all
                                disabled:opacity-50
                                flex
                                items-center
                                justify-center
                                gap-2
                              "
                            >
                              {adding ? (
                                <>
  <Loader2 className="w-5 h-5 animate-spin" />

  Importing {getCleanNames().length} items...

</>
                              ) : (
                                <>
                                  <Plus className="w-5 h-5" />
                                  Add {getCleanNames().length}{' '}
                                  {getCleanNames().length === 1
                                    ? 'Item'
                                    : 'Items'}{' '}
                                  to {getSelectedCategoryLabel()}
                                </>
                              )}
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* IMPORT RESULT */}

                      <AnimatePresence>
                        {addResult && (
                          <motion.div
                            initial={{
                              opacity: 0,
                              y: 8,
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                            }}
                            exit={{
                              opacity: 0,
                              y: 8,
                            }}
                            className="
                              mt-4
                              p-4
                              rounded-xl
                              bg-black/20
                              border
                              border-white/10
                            "
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-5 h-5 text-green-400" />

                              <p className="text-white text-sm font-medium">
                                Import completed
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-3">
                              <div
                                className="
                                  rounded-lg
                                  bg-green-500/5
                                  border
                                  border-green-500/10
                                  p-3
                                "
                              >
                                <p className="text-green-400 text-xl font-bold">
                                  {addResult.addedCount}
                                </p>

                                <p className="text-gray-500 text-xs">
                                  Added
                                </p>
                              </div>

                              <div
                                className="
                                  rounded-lg
                                  bg-yellow-500/5
                                  border
                                  border-yellow-500/10
                                  p-3
                                "
                              >
                                <p className="text-yellow-400 text-xl font-bold">
                                  {addResult.duplicateCount}
                                </p>

                                <p className="text-gray-500 text-xs">
                                  Duplicates skipped
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />

                  <p className="text-red-300">
                    {result.error}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =====================================================
          POPUP
      ====================================================== */}

      <AnimatePresence>
        {popup && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="
              fixed
              inset-0
              z-50
              flex
              items-center
              justify-center
              p-4
              bg-black/60
              backdrop-blur-sm
            "
            onClick={() => setPopup(null)}
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.92,
                y: 20,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.92,
                y: 20,
              }}
              transition={{
                duration: 0.2,
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              className="
                w-full
                max-w-md
                max-md:max-w-[calc(100vw-1.5rem)]
                max-md:my-3
                rounded-2xl
                bg-[#111111]
                border
                border-white/10
                shadow-2xl
                p-6
              "
            >
              {/* POPUP HEADER */}

              <div className="flex items-start gap-4">
                <div
                  className={`
                    w-12
                    h-12
                    rounded-xl
                    flex
                    items-center
                    justify-center
                    ${
                      popup.type === 'success'
                        ? 'bg-green-500/10'
                        : popup.type === 'duplicate'
                        ? 'bg-yellow-500/10'
                        : popup.type === 'partial'
                        ? 'bg-yellow-500/10'
                        : popup.type === 'info'
                        ? 'bg-blue-500/10'
                        : 'bg-red-500/10'
                    }
                  `}
                >
                  {getPopupIcon()}
                </div>

                <div className="flex-1">
                  <h3 className="text-white font-semibold text-lg">
                    {popup.title}
                  </h3>

                  <p className="text-gray-400 text-sm mt-1 leading-relaxed">
                    {popup.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPopup(null)}
                  className="
                    text-gray-500
                    hover:text-white
                    transition-colors
                  "
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* DUPLICATE LIST */}

              {popup.duplicates?.length > 0 && (
                <div
                  className="
                    mt-5
                    rounded-xl
                    bg-black/30
                    border
                    border-white/5
                    p-4
                  "
                >
                  <p className="text-gray-500 text-xs mb-2">
                    Skipped duplicate items
                  </p>

                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {popup.duplicates.map(
                      (duplicate, index) => (
                        <p
                          key={`${duplicate}-${index}`}
                          className="
                            text-gray-300
                            text-sm
                            flex
                            items-center
                            gap-2
                          "
                        >
                          <Copy
                            className="
                              w-3.5
                              h-3.5
                              text-yellow-400
                              shrink-0
                            "
                          />

                          <span className="break-words">
                            {duplicate}
                          </span>
                        </p>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* CLOSE */}

              <button
                type="button"
                onClick={() => setPopup(null)}
                className="
                  w-full
                  mt-5
                  py-2.5
                  rounded-xl
                  bg-white/5
                  border
                  border-white/10
                  text-white
                  font-medium
                  hover:bg-white/10
                  transition-colors
                "
              >
                Okay
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DocumentUpload;