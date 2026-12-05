#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int w, d;
    cin >> w >> d;
    cout << "Su Mo Tu We Th Fr Sa\n";
    for (int i = 0; i < w; i++) cout << "   ";
    for (int day = 1; day <= d; day++) {
        int col = (w + day - 1) % 7;
        cout << setw(2) << day;
        if (col == 6 || day == d) cout << "\n";
        else cout << " ";
    }
    return 0;
}
