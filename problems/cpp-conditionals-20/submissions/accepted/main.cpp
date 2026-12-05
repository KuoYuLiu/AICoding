#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        string s;
        cin >> s;
        int sum = 0, n = s.size();
        for (int i = 0; i < n; i++) {
            int d = s[n - 1 - i] - '0';
            if (i % 2 == 1) {
                d *= 2;
                if (d > 9) d -= 9;
            }
            sum += d;
        }
        if (sum % 10 != 0) {
            cout << "invalid\n";
            continue;
        }
        int two = stoi(s.substr(0, 2));
        string org = s[0] == '4' ? "VISA" : (two >= 51 && two <= 55) ? "MASTER" : (two == 34 || two == 37) ? "AMEX" : "OTHER";
        cout << "valid " << org << "\n";
    }
    return 0;
}
