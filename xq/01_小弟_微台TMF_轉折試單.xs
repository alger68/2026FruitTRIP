{ 小弟：微台 TMF 轉折試單（1分K）— 依「台指期教學_轉折之王篇」策略1 }
input: BBLen(20, "布林天數");
input: BBDev(2, "布林倍數");
input: LookBack(30, "前高前低K數");
input: VolMul(2, "爆量倍數");
input: StopPts(17, "停損點數");
input: MinRoom(10, "距中軌最少點數");
input: MaxBars(10, "最長持有K數");
input: StartT(090000, "開始進場時間");
input: EndT(132000, "停止進場時間");
input: FlatT(134000, "收盤前平倉時間");

settotalbar(BBLen + LookBack + 10);

variable: up(0), dn(0), mid(0), avgV(0), hiPrev(0), loPrev(0);
variable: shortSet(false), longSet(false), bars(0), ep(0);

up = BollingerBand(Close, BBLen, BBDev);
dn = BollingerBand(Close, BBLen, -BBDev);
mid = Average(Close, BBLen);
avgV = Average(Volume, 20)[2];
hiPrev = Highest(High, LookBack)[2];
loPrev = Lowest(Low, LookBack)[2];

{ 前一根在高位爆量，這一根推不動並跌破前低 → 空 }
shortSet = (High[1] >= up[1] or High[1] >= hiPrev)
   and Volume[1] >= avgV * VolMul
   and High <= High[1]
   and Close < Low[1];

{ 前一根在低位爆量，這一根跌不動並站上前高 → 多 }
longSet = (Low[1] <= dn[1] or Low[1] <= loPrev)
   and Volume[1] >= avgV * VolMul
   and Low >= Low[1]
   and Close > High[1];

if Position <> 0 then begin
   bars = bars + 1;
   ep = FilledAvgPrice;
   if Position < 0 then begin
      if Close >= ep + StopPts or Close <= mid or bars >= MaxBars then SetPosition(0);
   end else begin
      if Close <= ep - StopPts or Close >= mid or bars >= MaxBars then SetPosition(0);
   end;
   if Time >= FlatT then SetPosition(0);
end
else if Time >= StartT and Time <= EndT then begin
   { 離中軌太近就不做：停利空間不夠付成本 }
   if shortSet and Close - mid >= MinRoom then begin SetPosition(-1); bars = 0; end
   else if longSet and mid - Close >= MinRoom then begin SetPosition(1); bars = 0; end;
end;
