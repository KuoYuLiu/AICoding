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
    string s, t;
    getline(cin, s);
    for (char c : s)
        if (isalpha(c)) t += tolower(c);
    bool ok = true;
    for (size_t i = 0; i < t.size() / 2; i++)
        if (t[i] != t[t.size() - 1 - i]) ok = false;
    cout << (ok ? "yes" : "no") << "\n";
    return 0;
}
