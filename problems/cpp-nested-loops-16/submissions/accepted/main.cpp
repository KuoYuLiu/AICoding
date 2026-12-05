#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int d = min(min(i, j), min(n - 1 - i, n - 1 - j));
            if (j > 0) cout << " ";
            cout << d + 1;
        }
        cout << "\n";
    }
    return 0;
}
