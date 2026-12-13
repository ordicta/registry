struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn vnoise_0( p_1 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_1);
    var f_0 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_0 * f_0 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_0);
    var _S2 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S2), u_1.y);
}

fn rot_0( p_2 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S3 : f32 = p_2.x;
    var _S4 : f32 = p_2.y;
    return vec2<f32>(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

fn fbm_0( p_3 : vec2<f32>) -> f32
{
    var _S5 : vec2<f32> = p_3;
    var i_1 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_1 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_2 : f32 = s_1 + a_1 * vnoise_0(_S5);
        var _S6 : vec2<f32> = rot_0(_S5, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S7 : i32 = i_1 + i32(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S8 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S8 / (vec3<f32>(1.0f) + _S8);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    var _S9 : f32 = uv_0.y;
    var col_0 : vec3<f32> = mix(vec3<f32>(0.0099999997764825821f, 0.019999999552965164f, 0.059999998658895493f), vec3<f32>(0.019999999552965164f, 0.05000000074505806f, 0.11999999731779099f), vec3<f32>(_S9)) + vec3<f32>((step(0.99699997901916504f, hash21_0(floor(fragCoord_0 / vec2<f32>(2.0f)))) * 0.80000001192092896f * _S9));
    var i_2 : i32 = i32(0);
    var col_1 : vec3<f32> = col_0;
    loop
    {
        if((i_2 < i32(10)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_2);
        var x_0 : f32 = uv_0.x * 2.0f + fi_0 * 0.12999999523162842f;
        var h_0 : f32 = 0.44999998807907104f + 0.039999999105930328f * fi_0 + 0.11999999731779099f * fbm_0(vec2<f32>(x_0 * 1.5f + time_1 * 0.05000000074505806f, fi_0 * 3.0999999046325684f + time_1 * 0.029999999329447746f));
        var col_2 : vec3<f32> = col_1 + mix(vec3<f32>(0.10000000149011612f, 1.0f, 0.5f), vec3<f32>(0.60000002384185791f, 0.20000000298023224f, 1.0f), vec3<f32>((fi_0 / 10.0f))) * vec3<f32>((exp(- abs(_S9 - h_0) * 30.0f) * smoothstep(h_0 + 0.20000000298023224f, h_0, _S9 + 0.15000000596046448f))) * vec3<f32>(0.11999999731779099f) * vec3<f32>((0.60000002384185791f + 0.40000000596046448f * sin(x_0 * 6.0f + time_1 + fi_0)));
        i_2 = i_2 + i32(1);
        col_1 = col_2;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_1 * vec3<f32>(1.6000000238418579f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

