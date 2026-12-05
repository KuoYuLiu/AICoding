#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    string s;
    int b1, b2;
    cin >> s >> b1 >> b2;
    long long v = 0;
    for (char c : s) v = v * b1 + (isdigit(c) ? c - '0' : c - 'A' + 10);
    string digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", out;
    do {
        out = digits[v % b2] + out;
        v /= b2;
    } while (v > 0);
    cout << out << "\n";
    return 0;
}
