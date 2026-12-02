{ 大哥：小台 MTX 小弟失敗後順勢（1分K）— 依「台指期教學_轉折之王篇」策略2 }
input: BBLen(20, "布林天數");
input: BBDev(2, "布林倍數");
input: LookBack(30, "前高前低K數");
input: VolMul(2, "爆量倍數");
input: Buffer(5, "突破緩衝點數");
input: WaitBars(5, "訊號有效K數");
input: BigStop(20, "大哥停損點數");
input: BigTarget(40, "大哥停利點數");
input: MaxBars(15, "最長持有K數");
input: StartT(090000, "開始進場時間");
input: EndT(132000, "停止進場時間");
input: FlatT(134000, "收盤前平倉時間");

settotalbar(BBLen + LookBack + 10);

variable: up(0), dn(0), avgV(0), hiPrev(0), loPrev(0);
variable: shortSet(false), longSet(false);
variable: sigDir(0), sigLvl(0), sigAge(0), bars(0), ep(0);

up = BollingerBand(Close, BBLen, BBDev);
dn = BollingerBand(Close, BBLen, -BBDev);
avgV = Average(Volume, 20)[2];
hiPrev = Highest(High, LookBack)[2];
loPrev = Lowest(Low, LookBack)[2];

shortSet = (High[1] >= up[1] or High[1] >= hiPrev)
   and Volume[1] >= avgV * VolMul and High <= High[1] and Close < Low[1];
longSet = (Low[1] <= dn[1] or Low[1] <= loPrev)
   and Volume[1] >= avgV * VolMul and Low >= Low[1] and Close > High[1];

{ 記住小弟的訊號與關鍵價 }
if shortSet then begin sigDir = -1; sigLvl = High[1]; sigAge = 0; end
else if longSet then begin sigDir = 1; sigLvl = Low[1]; sigAge = 0; end
else if sigDir <> 0 then begin
   sigAge = sigAge + 1;
   if sigAge > WaitBars then sigDir = 0;
end;

if Position <> 0 then begin
   bars = bars + 1;
   ep = FilledAvgPrice;
   if Position > 0 then begin
      if Close <= ep - BigStop or Close >= ep + BigTarget or bars >= MaxBars then SetPosition(0);
   end else begin
      if Close >= ep + BigStop or Close <= ep - BigTarget or bars >= MaxBars then SetPosition(0);
   end;
   if Time >= FlatT then SetPosition(0);
end
else if Time >= StartT and Time <= EndT then begin
   { 小弟空單失敗：站上爆量高點 → 大哥做多 }
   if sigDir = -1 and Close > sigLvl + Buffer then begin
      SetPosition(1); bars = 0; sigDir = 0;
   end
   { 小弟多單失敗：跌破爆量低點 → 大哥做空 }
   else if sigDir = 1 and Close < sigLvl - Buffer then begin
      SetPosition(-1); bars = 0; sigDir = 0;
   end;
end;
