#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int y, m;
    cin >> y >> m;
    if (m < 1 || m > 12) {
        cout << "invalid\n";
    } else if (m == 2) {
        bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
        cout << (leap ? 29 : 28) << "\n";
    } else if (m == 4 || m == 6 || m == 9 || m == 11) {
        cout << 30 << "\n";
    } else {
        cout << 31 << "\n";
    }
    return 0;
}
