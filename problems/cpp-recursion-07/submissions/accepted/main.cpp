#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

string rev(const string &s) {
    if (s.empty()) return "";
    return rev(s.substr(1)) + s[0];
}

int main() {
    string s;
    cin >> s;
    cout << rev(s) << "\n";
    return 0;
}
