# sh suite.sh A|B|C : four walkthroughs at once, about a minute each
export SEC=${SEC:-62}
case $1 in
A) set -- "play dark 390 844 en 1 0/3" "play light 390 844 en 2 1/3" "play night 390 844 pt 3 2/3" "crawl light 390 844 en 4 0/4";;
B) set -- "crawl dark 390 844 en 5 1/4" "crawl dark 390 844 en 6 2/4" "crawl light 390 844 en 7 3/4" "screens light 390 844 en 8 0/1";;
C) set -- "play dark 1440 900 en 11 0/2" "play light 1440 900 en 12 1/2" "crawl light 1440 900 en 13 0/2" "screens dark 1440 900 en 14 0/1";;
D) set -- "crawl dark 1440 900 pt 15 1/2" "screens night 390 844 pt 16 0/1" "play light 390 667 en 17 2/3" "crawl night 390 667 pt 18 0/2";;
E) set -- "play dark 390 667 pt 21 0/2" "play light 390 844 pt 22 1/2" "crawl dark 390 844 en 23 0/2" "crawl light 390 844 pt 24 1/2";;
F) set -- "play dark 390 844 en 31 0/4" "play dark 390 844 en 32 1/4" "play dark 390 844 en 33 2/4" "play light 390 844 en 34 3/4";;
esac
for a in "$@"; do timeout 130 node crawl.cjs $a >/dev/null 2>&1 & done; wait
