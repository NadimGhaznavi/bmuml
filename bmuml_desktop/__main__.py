"""Launch the BMUml browser."""

import argparse
import logging
from pathlib import Path
import sys

import pymysql

from bmuml.constants.DBMUml import DBMUml
from bmuml_desktop.constants.DDesktop import DDesktop
from bmuml_desktop.constants.DText import DText
from bmuml_desktop.interface.Configuration import Configuration
from bmuml_desktop.interface.DbMgr import DbMgr
from bmuml_desktop.interface.Localizer import Localizer
from bmuml_desktop.interface.UseCaseDb import UseCaseDb
from bmuml_desktop.interface.UseCasePage import UseCasePage


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path,
                        default=Path(DBMUml.BASE_DIR + "-desktop") / "conf/bmforge.json")
    parser.add_argument("--language", default="en")
    parser.add_argument("--check", action="store_true",
                        help="Read the selected model without opening a window")
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO)
    localizer = Localizer(DDesktop.LOCALES_DIR)
    language = localizer.select(explicit=args.language)
    try:
        configuration = Configuration(args.config)
        with DbMgr(**configuration.database) as database:
            view = UseCaseDb(database).load(DDesktop.PROJECT_ID)
        html = UseCasePage(localizer, language).render(view)
    except (OSError, ValueError, LookupError, pymysql.MySQLError) as error:
        parser.exit(1, localizer.text(DText.STARTUP_ERROR, locale=language, detail=error) + "\n")
    if args.check:
        print(localizer.text(DText.READY, locale=language, count=len(view.use_cases)))
        return 0
    from PySide6.QtWidgets import QApplication
    from bmuml_desktop.interface.BrowserWindow import BrowserWindow

    app = QApplication([sys.argv[0]])
    window = BrowserWindow(html, localizer, language)
    window.show()
    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
