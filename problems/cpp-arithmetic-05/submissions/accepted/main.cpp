#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int x1, y1, x2, y2;
    cin >> x1 >> y1 >> x2 >> y2;
    cout << fixed << setprecision(2) << sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2)) << "\n" << abs(x1 - x2) + abs(y1 - y2) << "\n";
    return 0;
}
