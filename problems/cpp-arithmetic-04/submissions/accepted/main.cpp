#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long n;
    cin >> n;
    cout << n * n << "\n" << n * n * n << "\n" << fixed << setprecision(3) << sqrt((double)n) << "\n";
    return 0;
}
