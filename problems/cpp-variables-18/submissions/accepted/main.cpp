#include <iostream>
#include <string>
using namespace std;

int main() {
    long long g, y, r;
    int q;
    cin >> g >> y >> r >> q;
    long long cycle = g + y + r;
    for (int i = 0; i < q; i++) {
        long long t;
        cin >> t;
        long long pos = t % cycle;
        string color;
        long long left;
        if (pos < g) { color = "GREEN"; left = g - pos; }
        else if (pos < g + y) { color = "YELLOW"; left = g + y - pos; }
        else { color = "RED"; left = cycle - pos; }
        cout << color << " " << left << "\n";
    }
    return 0;
}
