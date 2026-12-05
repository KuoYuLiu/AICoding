#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    bool ok = s.size() == 10 && s[0] >= 'A' && s[0] <= 'Z' && (s[1] == '1' || s[1] == '2');
    for (int i = 2; ok && i < 10; i++)
        if (!isdigit(s[i])) ok = false;
    cout << (ok ? "valid" : "invalid") << "\n";
    return 0;
}
