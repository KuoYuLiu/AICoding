#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long a, d, t, total = 0;
    int day = 0;
    cin >> a >> d >> t;
    while (total < t) {
        day++;
        total += a + (day - 1) * d;
    }
    cout << day << " " << total << "\n";
    return 0;
}
