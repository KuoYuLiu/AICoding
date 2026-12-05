#include <iostream>
#include <string>
#include <cstdlib>
using namespace std;

int main() {
    int w, q, floor = 1, load = 0, moved = 0;
    cin >> w >> q;
    for (int i = 0; i < q; i++) {
        string cmd;
        int x;
        cin >> cmd >> x;
        if (cmd == "in") {
            if (load + x > w) cout << "overweight\n";
            else load += x;
        } else if (cmd == "out") {
            load -= x;
        } else {
            moved += abs(x - floor);
            floor = x;
        }
    }
    cout << floor << " " << load << " " << moved << "\n";
    return 0;
}
