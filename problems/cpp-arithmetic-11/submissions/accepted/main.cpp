#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int h, m;
    cin >> h >> m;
    double hour = (h % 12) * 30 + m * 0.5, minute = m * 6;
    double d = fabs(hour - minute);
    if (d > 180) d = 360 - d;
    cout << fixed << setprecision(1) << d << "\n";
    return 0;
}
