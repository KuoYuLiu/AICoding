#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, t;
    cin >> n >> t;
    int pos = -1, val = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x > t) {
            pos = i + 1;
            val = x;
            break;
        }
    }
    if (pos < 0) cout << "none\n";
    else cout << pos << " " << val << "\n";
    return 0;
}
