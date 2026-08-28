import { useEffect, useState } from 'react';

import {
  X,
  HelpCircle,
  LayoutDashboard,
  Film,
  Tv,
  PlaySquare,
  Upload,
  Search,
  Pencil,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';


const HelpModal = () => {

  const [open, setOpen] = useState(false);

  // ----------------------------------------------------------
  // OPEN AUTOMATICALLY WHEN APP LOADS
  // ----------------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);


  return (
    <>
      {/* ------------------------------------------------------
          FLOATING HELP BUTTON
      ------------------------------------------------------- */}

      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{
          scale: 1.05,
          y: -2
        }}
        whileTap={{
          scale: 0.95
        }}
        className="
          fixed
          bottom-6
          right-6
          z-40
          flex
          items-center
          gap-2
          px-4
          py-3
          rounded-full
          bg-gradient-to-r
          from-primary
          to-secondary
          text-white
          font-semibold
          shadow-xl
          shadow-primary/20
        "
      >
        <HelpCircle className="w-5 h-5" />
        Help
      </motion.button>


      {/* ------------------------------------------------------
          MODAL
      ------------------------------------------------------- */}

      <AnimatePresence>

        {open && (

          <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            exit={{
              opacity: 0
            }}
            className="
              fixed
              inset-0
              z-[100]
              flex
              items-center
              justify-center
              p-4
              bg-black/70
              backdrop-blur-md
            "
            onClick={() => setOpen(false)}
          >

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.92,
                y: 25
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0
              }}
              exit={{
                opacity: 0,
                scale: 0.92,
                y: 25
              }}
              transition={{
                duration: 0.25
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              className="
                w-full
                max-w-3xl
                max-h-[90vh]
                overflow-y-auto
                rounded-3xl
                bg-[#111111]
                border
                border-white/10
                shadow-2xl
                p-6
                md:p-8
              "
            >

              {/* ------------------------------------------------
                  HEADER
              ------------------------------------------------- */}

              <div className="
                flex
                items-start
                justify-between
                gap-4
                mb-7
              ">

                <div className="
                  flex
                  items-center
                  gap-4
                ">

                  <div className="
                    w-14
                    h-14
                    rounded-2xl
                    bg-primary/10
                    border
                    border-primary/20
                    flex
                    items-center
                    justify-center
                  ">

                    <Sparkles
                      className="
                        w-7
                        h-7
                        text-primary
                      "
                    />

                  </div>

                  <div>

                    <h2 className="
                      text-2xl
                      md:text-3xl
                      font-bold
                      text-white
                    ">
                      Welcome to PlutoVault
                    </h2>

                    <p className="
                      text-gray-400
                      mt-1
                    ">
                      Your personal Movies, Series &
                      Anime collection manager.
                    </p>

                  </div>

                </div>


                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="
                    p-2
                    rounded-xl
                    text-gray-500
                    hover:text-white
                    hover:bg-white/5
                  "
                >

                  <X className="w-5 h-5" />

                </button>

              </div>


              {/* ------------------------------------------------
                  QUICK INTRO
              ------------------------------------------------- */}

              <div className="
                rounded-2xl
                bg-primary/5
                border
                border-primary/10
                p-5
                mb-6
              ">

                <p className="
                  text-gray-300
                  text-sm
                  leading-relaxed
                ">
                  PlutoVault helps you organize your
                  entertainment collection into three
                  categories: Movies, Series, and Anime.
                  You can add items manually or extract
                  multiple names from supported files.
                </p>

              </div>


              {/* ------------------------------------------------
                  FEATURES
              ------------------------------------------------- */}

              <h3 className="
                text-white
                text-lg
                font-semibold
                mb-4
              ">
                Main Features
              </h3>


              <div className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-3
                mb-8
              ">

                <Feature
                  icon={LayoutDashboard}
                  title="Dashboard"
                  text="View collection statistics and your overall library progress."
                />

                <Feature
                  icon={Film}
                  title="Movies"
                  text="Manage your movie collection, search items, edit details and track status."
                />

                <Feature
                  icon={Tv}
                  title="Series"
                  text="Organize your series and keep track of what you are watching."
                />

                <Feature
                  icon={PlaySquare}
                  title="Anime"
                  text="Maintain a dedicated anime collection with the same management tools."
                />

                <Feature
                  icon={Upload}
                  title="Document Import"
                  text="Upload PDF, TXT, DOCX, XLSX or XLSM files and extract names automatically."
                />

                <Feature
                  icon={Search}
                  title="Search & Filtering"
                  text="Search your collection and filter items by category or status."
                />

              </div>


              {/* ------------------------------------------------
                  HOW TO USE
              ------------------------------------------------- */}

              <h3 className="
                text-white
                text-lg
                font-semibold
                mb-4
              ">
                How to Use PlutoVault
              </h3>


              <div className="
                space-y-3
                mb-8
              ">

                <Step
                  number="1"
                  title="Choose a section"
                  text="Open Dashboard, Movies, Series, Anime or Upload from the navigation bar."
                />

                <Step
                  number="2"
                  title="Add entertainment"
                  text="Add items manually or use the Upload section to extract multiple names from a file."
                />

                <Step
                  number="3"
                  title="Select a category"
                  text="After extraction, choose Movies, Series or Anime."
                />

                <Step
                  number="4"
                  title="Import"
                  text="Click the Add Items button. New items are added with the New status."
                />

                <Step
                  number="5"
                  title="Manage your library"
                  text="Edit, search, filter and update the progress or status of your entertainment."
                />

              </div>


              {/* ------------------------------------------------
                  DOCUMENT IMPORT
              ------------------------------------------------- */}

              <div className="
                rounded-2xl
                bg-black/30
                border
                border-white/10
                p-5
                mb-6
              ">

                <div className="
                  flex
                  items-center
                  gap-3
                  mb-4
                ">

                  <FileText
                    className="
                      w-5
                      h-5
                      text-primary
                    "
                  />

                  <h3 className="
                    text-white
                    font-semibold
                  ">
                    Document Import
                  </h3>

                </div>


                <div className="
                  space-y-3
                  text-sm
                  text-gray-400
                ">

                  <p>
                    Supported formats:
                    <span className="text-gray-200">
                      {' '}PDF, TXT, DOCX, XLSX and XLSM.
                    </span>
                  </p>

                  <p>
                    PlutoVault extracts text from the
                    uploaded file and displays the detected
                    names before importing them.
                  </p>

                  <div className="
                    flex
                    items-start
                    gap-3
                    rounded-xl
                    bg-yellow-500/5
                    border
                    border-yellow-500/10
                    p-4
                  ">

                    <Clock
                      className="
                        w-5
                        h-5
                        text-yellow-400
                        shrink-0
                      "
                    />

                    <p>
                      <span className="
                        text-yellow-400
                        font-medium
                      ">
                        Processing time:
                      </span>{' '}
                      extraction and importing can take
                      some time depending on the file size,
                      number of pages/items and format.
                      Large files may take longer.
                    </p>

                  </div>

                  <p>
                    Duplicate names are automatically
                    detected and skipped instead of being
                    added again.
                  </p>

                </div>

              </div>


              {/* ------------------------------------------------
                  STATUS
              ------------------------------------------------- */}

              <h3 className="
                text-white
                text-lg
                font-semibold
                mb-4
              ">
                Item Status
              </h3>


              <div className="
                grid
                grid-cols-1
                md:grid-cols-3
                gap-3
                mb-7
              ">

                <Status
                  icon={Sparkles}
                  title="New"
                  text="Items you have not started yet."
                />

                <Status
                  icon={Pencil}
                  title="In Progress"
                  text="Items you are currently watching."
                />

                <Status
                  icon={CheckCircle2}
                  title="Completed"
                  text="Items you have finished."
                />

              </div>


              {/* ------------------------------------------------
                  CLOSE
              ------------------------------------------------- */}

              <button
                type="button"
                onClick={() => setOpen(false)}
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
                "
              >
                Got it — Start Using PlutoVault
              </button>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>
    </>
  );
};


// ============================================================
// FEATURE COMPONENT
// ============================================================

const Feature = ({
  icon: Icon,
  title,
  text
}) => {

  return (
    <div className="
      rounded-xl
      bg-white/[0.02]
      border
      border-white/10
      p-4
    ">

      <div className="
        flex
        items-center
        gap-3
        mb-2
      ">

        <Icon className="
          w-5
          h-5
          text-primary
        " />

        <h4 className="
          text-white
          font-medium
        ">
          {title}
        </h4>

      </div>

      <p className="
        text-gray-500
        text-sm
        leading-relaxed
      ">
        {text}
      </p>

    </div>
  );
};


// ============================================================
// STEP COMPONENT
// ============================================================

const Step = ({
  number,
  title,
  text
}) => {

  return (
    <div className="
      flex
      gap-4
      items-start
    ">

      <div className="
        w-8
        h-8
        rounded-full
        bg-primary/10
        border
        border-primary/20
        text-primary
        flex
        items-center
        justify-center
        font-semibold
        text-sm
        shrink-0
      ">
        {number}
      </div>

      <div>

        <p className="
          text-white
          font-medium
        ">
          {title}
        </p>

        <p className="
          text-gray-500
          text-sm
          mt-1
          leading-relaxed
        ">
          {text}
        </p>

      </div>

    </div>
  );
};


// ============================================================
// STATUS COMPONENT
// ============================================================

const Status = ({
  icon: Icon,
  title,
  text
}) => {

  return (
    <div className="
      rounded-xl
      bg-white/[0.02]
      border
      border-white/10
      p-4
    ">

      <Icon className="
        w-5
        h-5
        text-primary
        mb-2
      " />

      <p className="
        text-white
        font-medium
      ">
        {title}
      </p>

      <p className="
        text-gray-500
        text-xs
        mt-1
        leading-relaxed
      ">
        {text}
      </p>

    </div>
  );
};


export default HelpModal;