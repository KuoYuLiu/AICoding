#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long n;
    cin >> n;
    int steps = 0;
    cout << n;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        cout << " " << n;
        steps++;
    }
    cout << "\n" << steps << "\n";
    return 0;
}
