#include <iostream>
#include <iomanip>
#include <algorithm>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    int sum = a + b + c;
    double avg = sum / 3.0;
    int maxv = max({a, b, c}), minv = min({a, b, c});
    cout << sum << " " << fixed << setprecision(2) << avg << " " << maxv - minv << "\n";
    return 0;
}
