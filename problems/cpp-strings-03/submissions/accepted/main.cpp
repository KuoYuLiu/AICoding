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
    string s, out;
    cin >> s;
    for (size_t i = 0; i < s.size(); i++) {
        if (i > 0) out += "-";
        out += s[i];
    }
    cout << out << "\n";
    return 0;
}
