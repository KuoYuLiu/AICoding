#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

bool isLeap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int dayOfYear(int y, int m, int d) {
    int days[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    int n = d;
    for (int i = 0; i < m - 1; i++) n += days[i];
    if (m > 2 && isLeap(y)) n++;
    return n;
}

int weekday(int y, int m, int d) {
    long long total = 0;
    for (int yy = 2000; yy < y; yy++) total += isLeap(yy) ? 366 : 365;
    total += dayOfYear(y, m, d) - 1;
    return (6 + total) % 7;
}

int main() {
    int y, m, d;
    cin >> y >> m >> d;
    cout << dayOfYear(y, m, d) << " " << weekday(y, m, d) << "\n";
    return 0;
}
