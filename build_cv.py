import base64, os

with open("RecipeHub/my-photo.jpg","rb") as f:
    photo_b64 = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode()

p = []
p.append("<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'/><title>Samba Pokharel - CV</title><style>")
p.append("@page{size:A4;margin:0;}*{margin:0;padding:0;box-sizing:border-box;}body{font-family:Calibri,Arial,sans-serif;font-size:12px;color:#1a1a1a;background:#fff;width:210mm;min-height:297mm;}")
p.append(".page{display:flex;width:210mm;min-height:297mm;}")

# Sidebar - deep navy blue
p.append(".sidebar{width:70mm;min-width:70mm;background:linear-gradient(180deg,#1a2744 0%,#243460 60%,#1a2744 100%);padding:24px 16px;display:flex;flex-direction:column;color:#fff;}")
p.append(".photo-wrap{text-align:center;margin-bottom:14px;}")
p.append(".photo-wrap img{width:100px;height:100px;border-radius:50%;object-fit:cover;object-position:top center;border:4px solid #e07b2a;box-shadow:0 0 0 3px rgba(224,123,42,0.3);}")
p.append(".name{text-align:center;font-size:16px;font-weight:700;margin-bottom:3px;color:#fff;letter-spacing:.3px;}")
p.append(".role{text-align:center;font-size:10.5px;color:#e07b2a;margin-bottom:20px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;}")
p.append(".ss{margin-bottom:16px;}")
p.append(".ss h3{font-size:10px;font-weight:700;border-bottom:2px solid #e07b2a;padding-bottom:3px;margin-bottom:8px;text-transform:uppercase;letter-spacing:1px;color:#e07b2a;}")
p.append(".sum{font-size:9.5px;color:#c8d0e0;line-height:1.6;text-align:justify;}")
p.append(".sk{margin-bottom:6px;}.sk-name{font-size:9.5px;font-weight:600;margin-bottom:2px;color:#e8edf5;}")
p.append(".sk-bg{background:rgba(255,255,255,0.15);border-radius:4px;height:5px;}.sk-bar{background:linear-gradient(90deg,#e07b2a,#f5a623);border-radius:4px;height:5px;}")
p.append(".ci{display:flex;align-items:flex-start;gap:7px;margin-bottom:6px;font-size:9.5px;line-height:1.4;color:#c8d0e0;}")
p.append(".ci-icon{width:18px;height:18px;border-radius:50%;background:#e07b2a;display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;flex-shrink:0;margin-top:1px;}")
p.append(".ss ul{padding-left:0;list-style:none;}.ss ul li{font-size:9.5px;margin-bottom:4px;color:#c8d0e0;padding-left:12px;position:relative;}")
p.append(".ss ul li::before{content:'';position:absolute;left:0;color:#e07b2a;font-size:9px;}")

# Main area
p.append(".main{flex:1;padding:24px 22px 22px 20px;background:#fff;}")
p.append(".ms{margin-bottom:15px;}")
p.append(".ms h2{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:#1a2744;margin-bottom:9px;padding-bottom:3px;border-bottom:2px solid #e07b2a;display:flex;align-items:center;gap:6px;}")
p.append(".ms h2 .icon{width:18px;height:18px;background:#e07b2a;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:9px;flex-shrink:0;}")
p.append(".it{margin-bottom:10px;padding-left:0;}")
p.append(".it-title{font-size:11px;font-weight:700;color:#1a2744;}")
p.append(".it-sub{font-size:10px;color:#e07b2a;font-weight:600;margin-bottom:1px;}")
p.append(".it-date{font-size:9.5px;color:#888;margin-bottom:3px;background:#f5f7fa;display:inline-block;padding:1px 7px;border-radius:10px;}")
p.append(".it ul{padding-left:13px;margin-top:3px;}")
p.append(".it ul li{font-size:9.5px;margin-bottom:2px;line-height:1.5;color:#333;}")
p.append(".soft-list{padding-left:0;list-style:none;display:flex;flex-wrap:wrap;gap:5px;}")
p.append(".soft-list li{font-size:9.5px;color:#1a2744;background:#f0f4ff;border:1px solid #c5d0e8;border-radius:12px;padding:2px 9px;}")
p.append("@media print{body{width:210mm;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.page{width:210mm;min-height:297mm;}}")
p.append("</style></head><body><div class='page'>")

# SIDEBAR
p.append("<div class='sidebar'>")
p.append("<div class='photo-wrap'><img src='" + photo_b64 + "' alt='Samba Pokharel'/></div>")
p.append("<div class='name'>Samba Pokharel</div><div class='role'>Website Developer</div>")
p.append("<div class='ss'><h3>Summary</h3><p class='sum'>Motivated and detail-oriented computing student with a strong foundation in web technologies, particularly using Django, React, Node.js and ASP.NET Core. Committed to continuously improving technical and problem-solving skills through practical experience and collaboration.</p></div>")
p.append("<div class='ss'><h3>Skills</h3>")
skills=[("ASP.NET Core / C#","85"),("React / Next.js","80"),("Node.js / Express.js","78"),("MongoDB / Mongoose","75"),("Django / Python","72"),("JavaScript / TypeScript","82"),("PostgreSQL / MySQL","70"),("HTML / CSS / Tailwind","88"),("Git / GitLab / GitHub","80")]
for n,v in skills:
    p.append("<div class='sk'><div class='sk-name'>"+n+"</div><div class='sk-bg'><div class='sk-bar' style='width:"+v+"%'></div></div></div>")
p.append("</div>")
p.append("<div class='ss'><h3>Contact</h3>")
p.append("<div class='ci'><div class='ci-icon'>@</div><span>sambapokharel7@gmail.com</span></div>")
p.append("<div class='ci'><div class='ci-icon'>T</div><span>+977 9829377866</span></div>")
p.append("<div class='ci'><div class='ci-icon'>L</div><span>Itahari, Sunsari, Nepal</span></div>")
p.append("<div class='ci'><div class='ci-icon'>G</div><span>github.com/sambapokharelpokharel</span></div>")
p.append("</div>")
p.append("<div class='ss'><h3>Hobbies</h3><ul><li>Online gaming</li><li>Reading books</li><li>Trekking</li><li>Coding challenges</li><li>Technology exploration</li></ul></div>")
p.append("</div>")

# MAIN
p.append("<div class='main'>")

# Internship
p.append("<div class='ms'><h2><span class='icon'>W</span>Internship Experience</h2><div class='it'><div class='it-title'>Full Stack Web Developer Intern</div><div class='it-sub'>RecipeHub Development Team &mdash; Itahari, Nepal</div><div class='it-date'>&#128197; July 2025 &mdash; October 2025</div><ul><li>Developed and enhanced the Individual Recipe Detail feature of a full-stack Recipe Management System using Node.js, Express.js, MongoDB and vanilla JavaScript.</li><li>Built a complete recipe detail page with dynamic API integration, skeleton loading states, error handling, and responsive Tailwind CSS design.</li><li>Implemented interactive 5-star rating system, bookmark/favourite functionality with optimistic UI updates, and paginated comments with full CRUD operations.</li><li>Fixed 21 critical bugs including auth token mismatch, broken form handlers, incorrect API endpoints, CORS misconfiguration and route conflicts.</li><li>Refactored backend services using .lean() queries, parallel Promise.all() for performance, and added input sanitization middleware to prevent NoSQL injection.</li><li>Contributed 50+ Git commits to the team GitLab repository following conventional commit standards (feat, fix, refactor, perf, docs, style).</li><li>Collaborated with a team of interns using GitLab branching workflow, merge requests and code reviews.</li></ul></div></div>")

# Projects
p.append("<div class='ms'><h2><span class='icon'>P</span>Projects</h2>")
p.append("<div class='it'><div class='it-title'>RecipeHub &mdash; Recipe Management System</div><div class='it-sub'>Node.js, Express.js, MongoDB, Tailwind CSS, JavaScript</div><ul><li>Built full-stack recipe platform with JWT auth, recipe CRUD, AI-generated descriptions via Google Gemini API and Cloudinary image uploads.</li><li>Developed recipe detail page with related recipes, star rating, favourites and paginated comments.</li></ul></div>")
p.append("<div class='it'><div class='it-title'>DriveSense &mdash; Vehicle Parts Management System</div><div class='it-sub'>ASP.NET Core 9, Next.js 15, PostgreSQL, Entity Framework Core</div><ul><li>Built full-stack platform for a vehicle service and parts retail centre with JWT role-based authentication.</li><li>Created customer reports with pagination and CSV export.</li></ul></div>")
p.append("<div class='it'><div class='it-title'>Hospital Management System</div><div class='it-sub'>Advanced Java</div><ul><li>Developed web-based system for patient registration, appointment scheduling and medical records management.</li></ul></div>")
p.append("<div class='it'><div class='it-title'>Music Player</div><div class='it-sub'>React, Django REST Framework</div><ul><li>Real-time song streaming with playlist management, user authentication and responsive React UI.</li></ul></div>")
p.append("<div class='it'><div class='it-title'>Printer E-Commerce Website</div><div class='it-sub'>HTML, CSS, JavaScript</div><ul><li>Product catalogue with filtering, comparisons, and secure checkout with clean UI.</li></ul></div>")
p.append("</div>")

# Education
p.append("<div class='ms'><h2><span class='icon'>E</span>Education</h2><div class='it'><div class='it-title'>BSc (Hons) Computing</div><div class='it-sub'>Itahari International College, 2023 &mdash; Present</div><ul><li>London Metropolitan University affiliation. Focus on software development, web technologies and database management.</li><li>Relevant coursework: Data Structures, Algorithms, Web Development, Database Systems.</li></ul></div><div class='it'><div class='it-title'>+2 in Commerce</div><div class='it-sub'>Vishwa Adarsha School, 2022 &mdash; 2023</div><ul><li>Itahari, Sunsari. Strong foundation in mathematics and analytical thinking.</li></ul></div></div>")

# Soft Skills
p.append("<div class='ms'><h2><span class='icon'>S</span>Soft Skills</h2><ul class='soft-list'><li>Team Collaborator</li><li>Attention to Detail</li><li>Time Management</li><li>Adaptable</li><li>Problem Solving</li><li>Communication</li><li>Fast Learner</li><li>Deadline Driven</li></ul></div>")

# Reference
p.append("<div class='ms'><h2><span class='icon'>R</span>Reference</h2><div class='it'><div class='it-title'>Sudam Shrestha</div><div class='it-sub'>Supervisor &mdash; RecipeHub Development Team</div><ul><li>Available upon request</li></ul></div><div class='it'><div class='it-title'>Delish Khadka</div><ul><li>Email: delishkhadka@gmail.com</li></ul></div></div>")

p.append("</div></div></body></html>")

html = "\n".join(p)
with open("RecipeHub/Samba_Pokharel_CV.html","w",encoding="utf-8") as f:
    f.write(html)
print("Done. Size:", os.path.getsize("RecipeHub/Samba_Pokharel_CV.html"), "bytes")
