#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int m, t, total = 0, months = 0;
    cin >> m >> t;
    while (total < t) {
        total += m;
        months++;
    }
    cout << months << "\n";
    return 0;
}
