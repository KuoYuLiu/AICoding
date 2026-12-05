#include <iostream>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    for (int i = 0; i < r; i++) {
        int sum = 0, x;
        for (int j = 0; j < c; j++) {
            cin >> x;
            sum += x;
        }
        cout << sum << "\n";
    }
    return 0;
}
