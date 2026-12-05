#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

const int VAL[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
const string SYM[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

string toRoman(int n) {
    string s;
    for (int i = 0; i < 13; i++)
        while (n >= VAL[i]) {
            s += SYM[i];
            n -= VAL[i];
        }
    return s;
}

int value(char c) {
    string letters = "IVXLCDM";
    int v[] = {1, 5, 10, 50, 100, 500, 1000};
    return v[letters.find(c)];
}

int fromRoman(const string &s) {
    int total = 0;
    for (size_t i = 0; i < s.size(); i++) {
        int v = value(s[i]);
        if (i + 1 < s.size() && v < value(s[i + 1])) total -= v;
        else total += v;
    }
    return total;
}

int main() {
    int q;
    cin >> q;
    while (q--) {
        string t;
        cin >> t;
        if (isdigit(t[0])) cout << toRoman(stoi(t)) << "\n";
        else cout << fromRoman(t) << "\n";
    }
    return 0;
}
