# Document Scanner OCR assets

- English OCR model from [Tesseract tessdata_fast 4.1.0](https://github.com/tesseract-ocr/tessdata_fast/tree/4.1.0), Apache 2.0. The original model is gzip-compressed here.
- Noto Sans from the [Noto Fonts repository](https://github.com/notofonts/noto-fonts/blob/main/hinted/ttf/NotoSans/NotoSans-Regular.ttf), under the SIL Open Font License. The font is used for searchable PDF text.
- The scanner uses Tesseract.js 7, its LSTM WebAssembly core and worker, and @pdf-lib/fontkit 1.1.1. See their [Tesseract.js source](https://github.com/naptha/tesseract.js), [core source](https://github.com/naptha/tesseract.js-core), and [Fontkit source](https://github.com/Hopding/fontkit). Fontkit's npm package declares MIT and credits Andrew Dillon and Devon Govett.
