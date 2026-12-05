#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

int toMinutes(const string &s) {
    bool ok = s.size() == 5 && s[2] == ':' && isdigit(s[0]) && isdigit(s[1]) && isdigit(s[3]) && isdigit(s[4]);
    if (!ok) throw invalid_argument("invalid time: " + s);
    int h = (s[0] - '0') * 10 + (s[1] - '0'), m = (s[3] - '0') * 10 + (s[4] - '0');
    if (h > 23 || m > 59) throw invalid_argument("invalid time: " + s);
    return h * 60 + m;
}

int main() {
    string a, b;
    cin >> a >> b;
    try {
        int x = toMinutes(a);
        int y = toMinutes(b);
        cout << y - x << "\n";
    } catch (const invalid_argument &e) {
        cout << e.what() << "\n";
    }
    return 0;
}
