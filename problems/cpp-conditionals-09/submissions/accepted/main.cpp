#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int k;
    cin >> k;
    double fee = 0;
    if (k > 500) { fee += (k - 500) * 3.9; k = 500; }
    if (k > 330) { fee += (k - 330) * 2.9; k = 330; }
    if (k > 120) { fee += (k - 120) * 2.1; k = 120; }
    fee += k * 1.6;
    cout << fixed << setprecision(2) << fee << "\n";
    return 0;
}
