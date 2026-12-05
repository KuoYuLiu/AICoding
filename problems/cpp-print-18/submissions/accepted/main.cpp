#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    int w = to_string(n).size();
    for (int i = 1; i <= n; i++) {
        int v;
        cin >> v;
        string label = to_string(i);
        cout << string(w - label.size(), ' ') << label << " |";
        if (v > 0) cout << " " << string(v, '#');
        cout << "\n";
    }
    return 0;
}
