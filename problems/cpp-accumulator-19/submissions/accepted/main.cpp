#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int a, b, count = 0;
    long long sum = 0;
    cin >> a >> b;
    for (int n = a; n <= b; n++) {
        if (n < 2) continue;
        bool prime = true;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                prime = false;
                break;
            }
        }
        if (prime) {
            count++;
            sum += n;
        }
    }
    cout << count << " " << sum << "\n";
    return 0;
}
