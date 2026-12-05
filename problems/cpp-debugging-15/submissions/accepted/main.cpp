#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    long long x, sum = 0;
    int count = 0;
    while (cin >> x) {
        sum += x;
        count++;
    }
    double avg = count == 0 ? 0 : (double)sum / count;
    cout << count << " " << sum << " " << fixed << setprecision(2) << avg << "\n";
    return 0;
}
