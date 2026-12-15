export interface BrowserRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => BrowserRecognition;
export function getSpeechRecognition(): RecognitionConstructor | undefined {
  const browser = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return window.isSecureContext ? browser.SpeechRecognition ?? browser.webkitSpeechRecognition : undefined;
}

export const noSpeechMessage = 'لم نسمع كلامًا واضحًا. جرّب مرة أخرى أو اكتب سؤالك.';

export function speechErrorMessage(error: string): string {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'لم يسمح المتصفح باستخدام الميكروفون. اسمح به من إعدادات الموقع أو اكتب سؤالك.';
    case 'no-speech':
      return noSpeechMessage;
    case 'audio-capture':
      return 'لم يتمكن المتصفح من الوصول إلى الميكروفون. تحقّق من توصيله أو اكتب سؤالك.';
    case 'network':
      return 'تعذّر الاتصال بخاصية التعرّف على الكلام في المتصفح. جرّب مرة أخرى أو اكتب سؤالك.';
    case 'language-not-supported':
      return 'متصفحك لا يدعم التعرّف على العربية المصرية. يمكنك كتابة سؤالك.';
    default:
      return 'تعذّر تشغيل الإدخال الصوتي. جرّب مرة أخرى أو اكتب سؤالك.';
  }
}
