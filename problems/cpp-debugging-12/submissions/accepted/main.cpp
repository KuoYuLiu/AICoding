#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    string s;
    cin >> s;
    int sum = 0;
    long long rev = 0;
    for (int i = s.size() - 1; i >= 0; i--) {
        int d = s[i] - '0';
        sum += d;
        rev = rev * 10 + d;
    }
    cout << sum << "\n" << rev << "\n";
    return 0;
}
