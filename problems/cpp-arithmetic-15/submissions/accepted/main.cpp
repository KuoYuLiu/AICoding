#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int y, m, d;
    cin >> y >> m >> d;
    if (m < 3) {
        m += 12;
        y--;
    }
    int k = y % 100, j = y / 100;
    int h = (d + 13 * (m + 1) / 5 + k + k / 4 + j / 4 + 5 * j) % 7;
    string names[] = {"Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"};
    cout << names[h] << "\n";
    return 0;
}
