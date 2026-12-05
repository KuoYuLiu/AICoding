#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        int k, x, sum = 0;
        cin >> k;
        for (int j = 0; j < k; j++) {
            cin >> x;
            sum += x;
        }
        if (k == 0) cout << "none\n";
        else cout << (double)sum / k << "\n";
    }
    return 0;
}
