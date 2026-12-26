import sys
s=open(sys.argv[1],encoding='utf-8').read(); i=s.rindex('})();\n</script>')
open(sys.argv[2],'w',encoding='utf-8').write(s[:i]+'window.__T=function(c){ return eval(c); };\n'+s[i:])
