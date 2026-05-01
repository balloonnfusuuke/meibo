import React from 'react';
import { FileSpreadsheet, FileText, Loader2, PlayCircle } from 'lucide-react';
import { parseFile } from '../utils/fileParser';
import { AppState } from '../types';

interface DropZoneProps {
  onDataLoaded: (data: any[]) => void;
  setAppState: (state: AppState) => void;
  appState: AppState;
}

/**
 * サンプル名簿（「サンプルデータで試す」用）
 * - No + 氏名 + ヨミガナ + 人数（simpleService の列推定と整合）
 * - 五十音の見出し分岐、重複名、長い名前、カナのみ／漢字のみ、英字、人数表記のバリエーションを含む
 */
const SAMPLE_DATA: any[][] = [
  ["No", "氏名", "ヨミガナ", "人数"],
  // あ行〜（見出しの切り替わり確認用）
  [1, "朝倉未来", "あさくらみらい", 1],
  [2, "井上真理子 様", "いのうえまりこ", 2],
  [3, "上野宇一郎", "うえのういちろう", 1],
  [4, "江川英樹 殿", "えがわひでき", 3],
  [5, "大石雄介", "おおいしゆうすけ", "２"], // 全角数字
  // か行（濁音は五十音見出しで「か」などに寄せられる想定）
  [6, "加藤健", "かとうけん", 1],
  [7, "北島元気", "きたじまげんき", 4],
  [8, "倉田久美子", "くらたくみこ", 1],
  [9, "源頼朝（歴史研究会）", "みなもとのよりとも", 2], // 長めの表示名
  [10, "後藤美咲", "ごとうみさき", 1],
  // さ行
  [11, "佐藤一郎", "さとういちろう", 2],
  [12, "鈴木直子", "すずきなおこ", 1],
  [13, "関根誠", "せきねまこと", "約10名"], // 文中の数字
  [14, "園田大輔", "そのだだいすけ", 1],
  // た行
  [15, "高橋誠", "たかはしまこと", 1],
  [16, "立花優", "たちばなゆう", 2],
  [17, "寺島拓哉", "てらしまたくや", 1],
  [18, "戸田恵子", "とだけいこ", 3],
  // な行
  [19, "中村航", "なかむらわたる", 1],
  [20, "西野未設定人数", "にしのあきら", ""], // 人数欠落 → 1 名扱い想定
  [21, "野口結衣", "のぐちゆい", 2],
  // は行（半濁音・濁音の読み）
  [22, "浜田隼人", "はまだはやと", 1],
  [23, "樋口美穂", "ひぐちみほ", 2],
  [24, "藤原花子", "ふじわらはなこ", 1],
  [25, "別所健吾", "べっしょけんご", 1],
  [26, "本多正純", "ほんだまさずみ", 5],
  // ま行
  [27, "松本潤", "まつもとじゅん", 1],
  [28, "三浦大知", "みうらだいち", 2],
  [29, "村上海賊の末裔イベント実行委員会", "むらかみかいぞく", 8], // 長い団体名
  // や行
  [30, "矢部雅人", "やべまさと", 1],
  [31, "ゆめタウン企画担当", "ゆめたうんきかく", 3],
  [32, "吉田遼", "よしだりょう", 1],
  // ら行
  [33, "若松凛", "わかまつりん", 1],
  // わ行・を・ん
  [34, "渡部亮", "わたなべりょう", 1],
  [35, "をかべ歴史同好会", "をかべれきし", 2],
  [36, "問合せ窓口（ん行確認用）", "んもんせい", 1],
  // 英字・数字・その他（漢字のみで読みなし）
  [37, "Alice Carter", "ありすかーたー", 1],
  [38, "Bob 様", "ぼぶ", 2],
  [39, "7G 株式会社 来場者", "せぶんじー", 6],
  [40, "薑（きょう）直筆サイン会", "", 1], // ヨミ空欄 → 名前でソート・「その他」寄り
  [41, "龍ヶ崎市文化会館 用務", "", 2],
  // 重複チェック用（同姓同名に近いケース）
  [42, "高橋誠", "たかはしまこと", 2],
  [43, "佐藤一郎", "さとういちろう", 1],
  // 備考: 2列だけの別フォーマットは列推定が崩れるため混在させていない（実ファイルで試す想定）
];

const DropZone: React.FC<DropZoneProps> = ({ onDataLoaded, setAppState, appState }) => {

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = async (file: File) => {
    setAppState(AppState.PROCESSING);
    try {
      const rawData = await parseFile(file);
      onDataLoaded(rawData);
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
      alert("ファイルの読み込みに失敗しました。");
    }
  };

  const handleSampleClick = () => {
    onDataLoaded(SAMPLE_DATA);
  };

  const isProcessing = appState === AppState.PROCESSING;

  return (
    <div className="w-full max-w-2xl mx-auto mt-6">
      
      {/* Info Message */}
      <div className="text-center mb-6 text-sm text-slate-500">
        CSVまたはExcelファイルを読み込みます。<br/>
        漢字が含まれる名前は「その他」に分類されます。<br/>
        必要に応じてリスト上で手動編集してください。
      </div>

      <label 
        className={`
          flex flex-col items-center justify-center w-full h-64 
          border-2 border-dashed rounded-3xl cursor-pointer 
          transition-all duration-300 group relative overflow-hidden
          ${isProcessing 
            ? 'border-indigo-300 bg-indigo-50 cursor-wait' 
            : 'border-slate-300 hover:border-indigo-500 hover:bg-slate-50 bg-white'
          }
        `}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4 z-10">
          {isProcessing ? (
            <>
              <Loader2 className="w-12 h-12 mb-4 text-indigo-600 animate-spin" />
              <p className="mb-2 text-lg font-semibold text-indigo-700">
                読み込み中...
              </p>
              <p className="text-sm text-indigo-500">
                データを解析しています
              </p>
            </>
          ) : (
            <>
              <div className="flex space-x-4 mb-4 text-slate-400 group-hover:text-indigo-500 transition-colors">
                <FileSpreadsheet className="w-10 h-10" />
                <FileText className="w-10 h-10" />
              </div>
              <p className="mb-2 text-xl font-bold text-slate-700">
                CSV または Excel をドロップ
              </p>
              <p className="text-sm text-slate-500">
                ファイルを読み込んで名簿を作成
              </p>
            </>
          )}
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleFileChange}
          disabled={isProcessing}
        />
      </label>

      {!isProcessing && (
        <div className="mt-8 flex justify-center">
            <button
                onClick={handleSampleClick}
                className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors px-4 py-2 rounded-lg hover:bg-slate-100 group"
            >
                <PlayCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium underline underline-offset-4 decoration-slate-300 group-hover:decoration-indigo-600">
                    サンプルデータで試す
                </span>
            </button>
        </div>
      )}
    </div>
  );
};

export default DropZone;