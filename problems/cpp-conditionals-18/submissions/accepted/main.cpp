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
        int y, m, d;
        char c;
        cin >> y >> c >> m >> c >> d;
        bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
        int md[] = {31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        if (y < 1 || m < 1 || m > 12 || d < 1 || d > md[m - 1]) {
            cout << "invalid\n";
            continue;
        }
        int day = d;
        for (int i = 0; i < m - 1; i++) day += md[i];
        cout << day << "\n";
    }
    return 0;
}
