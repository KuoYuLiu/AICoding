#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, s, a = 0, b = 0, c = 0, d = 0, f = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> s;
        if (s >= 90) a++;
        else if (s >= 80) b++;
        else if (s >= 70) c++;
        else if (s >= 60) d++;
        else f++;
    }
    cout << "A " << a << "\nB " << b << "\nC " << c << "\nD " << d << "\nF " << f << "\n";
    return 0;
}
