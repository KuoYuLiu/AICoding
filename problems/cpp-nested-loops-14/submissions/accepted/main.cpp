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
        long long c = 1;
        for (int j = 0; j <= i; j++) {
            if (j > 0) cout << " ";
            cout << c;
            c = c * (i - j) / (j + 1);
        }
        cout << "\n";
    }
    return 0;
}
