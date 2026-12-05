#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x, cnt[7] = {0};
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        cnt[x]++;
    }
    for (int d = 1; d <= 6; d++) cout << d << ": " << cnt[d] << "\n";
    return 0;
}
