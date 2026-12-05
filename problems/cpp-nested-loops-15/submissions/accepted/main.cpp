#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, found = 0;
    cin >> n;
    for (int x = 2; found < n; x++) {
        bool prime = true;
        for (int d = 2; d * d <= x; d++)
            if (x % d == 0) {
                prime = false;
                break;
            }
        if (prime) {
            found++;
            if (found % 10 != 1) cout << " ";
            cout << x;
            if (found % 10 == 0 || found == n) cout << "\n";
        }
    }
    return 0;
}
