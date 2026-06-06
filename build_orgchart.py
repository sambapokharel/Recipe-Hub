content = """<!DOCTYPE html>
<html lang=""en""><head><meta charset=""UTF-8""/>
<title>Code IT Organisation Chart</title>
<style>
@page{size:A4 landscape;margin:10mm;}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:Calibri,Arial,sans-serif;background:#eef2ff;width:277mm;min-height:190mm;padding:10mm;}
h1{text-align:center;font-size:24px;font-weight:700;color:#1a2744;margin-bottom:3px;letter-spacing:1px;}
h2{text-align:center;font-size:11px;color:#e07b2a;margin-bottom:20px;letter-spacing:3px;text-transform:uppercase;}
.chart{display:flex;flex-direction:column;align-items:center;}
.nd{border-radius:6px;padding:5px 10px;font-size:9px;font-weight:700;text-align:center;min-width:75px;max-width:105px;line-height:1.35;box-shadow:0 2px 8px rgba(0,0,0,.18);display:inline-block;}
.ceo{background:linear-gradient(135deg,#e07b2a,#f5a623);color:#fff;font-size:12px;padding:8px 22px;border-radius:8px;box-shadow:0 4px 14px rgba(224,123,42,.45);}
.dept{background:linear-gradient(135deg,#1a2744,#2d4a8a);color:#fff;}
.mid{background:#2d4a8a;color:#fff;}
.team{background:#3a5fa0;color:#fff;}
.sub{background:#fff;color:#1a2744;border:2px solid #3a5fa0;}
.intern{background:#e07b2a;color:#fff;font-size:8.5px;}
.vl{width:2px;background:#3a5fa0;margin:0 auto;}
.hl{height:2px;background:#3a5fa0;}
.br{display:flex;flex-direction:column;align-items:center;}
.row{display:flex;align-items:flex-start;justify-content:center;gap:14px;}
@media print{body{background:#eef2ff;-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style></head><body>
<h1>Code IT</h1><h2>Organisation Chart</h2>
<div class=""chart"">
<div class=""br"">
  <div class=""nd ceo"">CEO</div>
  <div class=""vl"" style=""height:18px""></div>
  <div class=""hl"" style=""width:580px""></div>
  <div class=""row"" style=""width:580px;justify-content:space-between;align-items:flex-start;"">

    <div class=""br"">
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd dept"">Development</div>
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd mid"">Team Lead /<br/>Project Manager</div>
      <div class=""vl"" style=""height:14px""></div>
      <div class=""hl"" style=""width:260px""></div>
      <div class=""row"" style=""width:260px;justify-content:space-between;"">
        <div class=""br""><div class=""vl"" style=""height:12px""></div><div class=""nd team"">Software / Web</div><div class=""vl"" style=""height:12px""></div><div class=""row"" style=""gap:6px;""><div class=""br""><div class=""nd sub"">Developers</div></div><div class=""br""><div class=""nd sub"">Intern Support</div><div class=""vl"" style=""height:10px""></div><div class=""nd intern"">Intern</div></div></div></div>
        <div class=""br""><div class=""vl"" style=""height:12px""></div><div class=""nd team"">Mobile App<br/>Development</div><div class=""vl"" style=""height:12px""></div><div class=""row"" style=""gap:6px;""><div class=""br""><div class=""nd sub"">Developers</div></div><div class=""br""><div class=""nd sub"">Intern Support</div><div class=""vl"" style=""height:10px""></div><div class=""nd intern"">Intern</div></div></div></div>
        <div class=""br""><div class=""vl"" style=""height:12px""></div><div class=""nd team"">UI / UX</div><div class=""vl"" style=""height:12px""></div><div class=""row"" style=""gap:6px;""><div class=""br""><div class=""nd sub"">Designer</div></div><div class=""br""><div class=""nd sub"">Intern Support</div><div class=""vl"" style=""height:10px""></div><div class=""nd intern"">Intern</div></div></div></div>
      </div>
    </div>

    <div class=""br"">
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd dept"">Marketing</div>
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd mid"">Marketing Manager</div>
      <div class=""vl"" style=""height:10px""></div>
      <div class=""nd sub"">Content Team</div>
      <div class=""vl"" style=""height:8px""></div>
      <div class=""nd sub"">Digital Marketing Team</div>
      <div class=""vl"" style=""height:8px""></div>
      <div class=""nd sub"">Graphic Designer</div>
      <div class=""vl"" style=""height:8px""></div>
      <div class=""nd sub"">Video Editor</div>
    </div>

    <div class=""br"">
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd dept"">Academic</div>
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd mid"">Academic Head</div>
      <div class=""vl"" style=""height:10px""></div>
      <div class=""row"" style=""gap:8px;""><div class=""br""><div class=""nd sub"">Instructor</div></div><div class=""br""><div class=""nd sub"">Student Support</div></div></div>
    </div>

    <div class=""br"">
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd dept"">People &amp;<br/>Culture</div>
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd mid"">Student Counsellor</div>
    </div>

    <div class=""br"">
      <div class=""vl"" style=""height:14px""></div>
      <div class=""nd dept"">Finance</div>
    </div>

  </div>
</div>
</div>
</body></html>
"""
with open("RecipeHub/CodeIT_OrgChart.html","w",encoding="utf-8") as f:
    f.write(content)
print("saved")
