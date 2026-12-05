#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    string s;
    long long m;
    cin >> s >> m;
    long long r = 0;
    int r3 = 0, r9 = 0, r11 = 0;
    for (char c : s) {
        int d = c - '0';
        r = (r * 10 + d) % m;
        r3 = (r3 * 10 + d) % 3;
        r9 = (r9 * 10 + d) % 9;
        r11 = (r11 * 10 + d) % 11;
    }
    cout << r << "\n" << (r3 == 0 ? "yes" : "no") << "\n" << (r9 == 0 ? "yes" : "no") << "\n" << (r11 == 0 ? "yes" : "no") << "\n";
    return 0;
}
