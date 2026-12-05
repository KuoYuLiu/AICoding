#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string s;
    cin >> s;
    int last[26];
    fill(last, last + 26, -1);
    int start = 0, best = 0, bestStart = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int c = s[i] - 'a';
        if (last[c] >= start) start = last[c] + 1;
        last[c] = i;
        if (i - start + 1 > best) {
            best = i - start + 1;
            bestStart = start;
        }
    }
    cout << best << "\n" << s.substr(bestStart, best) << "\n";
    return 0;
}
