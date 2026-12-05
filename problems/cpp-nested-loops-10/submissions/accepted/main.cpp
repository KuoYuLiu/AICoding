#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int m, n;
    bool found = false;
    cin >> m >> n;
    for (int x = 0; x * 5 <= m; x++) {
        for (int y = 0; x * 5 + y * 3 <= m; y++) {
            int z = n - x - y;
            if (z >= 0 && z % 3 == 0 && x * 5 + y * 3 + z / 3 == m) {
                cout << x << " " << y << " " << z << "\n";
                found = true;
            }
        }
    }
    if (!found) cout << "none\n";
    return 0;
}
