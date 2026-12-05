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
    string s, st;
    cin >> s;
    bool ok = true;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st += c;
        else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.back() != want) {
                ok = false;
                break;
            }
            st.pop_back();
        }
    }
    cout << (ok && st.empty() ? "yes" : "no") << "\n";
    return 0;
}
