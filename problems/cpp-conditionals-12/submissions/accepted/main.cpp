#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int x, y;
    cin >> x >> y;
    if (x == 0 && y == 0) cout << "origin\n";
    else if (y == 0) cout << "x-axis\n";
    else if (x == 0) cout << "y-axis\n";
    else if (x > 0) cout << (y > 0 ? 1 : 4) << "\n";
    else cout << (y > 0 ? 2 : 3) << "\n";
    return 0;
}
