#include <iostream>
#include <string>
using namespace std;

int main() {
    int w;
    string title;
    cin >> w;
    getline(cin >> ws, title);
    if ((int)title.size() > w) title = title.substr(0, w);
    cout << string(w, '=') << "\n";
    cout << string((w - title.size()) / 2, ' ') << title << "\n";
    cout << string(w, '=') << "\n";
    return 0;
}
