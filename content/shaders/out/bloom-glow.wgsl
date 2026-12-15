struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S1 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S1, _S1, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S2 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S2, p_0.y, _S2) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn lamps_0( p_1 : vec2<f32>,  t_2 : f32) -> vec3<f32>
{
    var _S3 : f32 = p_1.y;
    var _S4 : vec3<f32> = vec3<f32>(0.0099999997764825821f, 0.012000000104308128f, 0.02500000037252903f) + vec3<f32>(0.019999999552965164f, 0.0099999997764825821f, 0.029999999329447746f) * vec3<f32>((_S3 + 1.0f));
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S4;
    loop
    {
        if((i_0 < i32(7)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var d_1 : f32 = length(p_1 - vec2<f32>(-2.4000000953674316f + fi_0 * 0.80000001192092896f, 0.34999999403953552f * sin(fi_0 * 1.7000000476837158f + t_2 * 0.5f) - 0.10000000149011612f));
        var tint_0 : vec3<f32> = rainbow_0(fi_0 * 0.14000000059604645f + 0.019999999552965164f * t_2);
        var col_1 : vec3<f32> = col_0 + tint_0 * vec3<f32>(0.0040000001899898052f) / vec3<f32>((d_1 * d_1 + 0.00060000002849847078f)) + tint_0 * vec3<f32>(3.0f) * vec3<f32>(smoothstep(0.070000000298023224f, 0.05000000074505806f, d_1));
        i_0 = i_0 + i32(1);
        col_0 = col_1;
    }
    if((_S3 < -0.55000001192092896f))
    {
        col_0 = col_0 * vec3<f32>(0.40000000596046448f);
    }
    return col_0 + vec3<f32>(1.0f, 0.80000001192092896f, 0.40000000596046448f) * vec3<f32>((step(0.81999999284744263f, hash21_0(floor(p_1 * vec2<f32>(6.0f)))) * step(_S3, -0.30000001192092896f) * step(-0.94999998807907104f, _S3))) * vec3<f32>(1.5f) * vec3<f32>(step(abs(fract(p_1.x * 6.0f) - 0.5f), 0.30000001192092896f)) * vec3<f32>(step(abs(fract(_S3 * 6.0f) - 0.5f), 0.30000001192092896f));
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S5 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S5 / (vec3<f32>(1.0f) + _S5);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_2 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var base_0 : vec3<f32> = lamps_0(p_2, time_1);
    const _S6 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var r_0 : i32 = i32(1);
    var bloom_0 : vec3<f32> = _S6;
    var wsum_0 : f32 = 0.0f;
    loop
    {
        if((r_0 <= i32(5)))
        {
        }
        else
        {
            break;
        }
        var _S7 : f32 = f32(r_0);
        var _S8 : f32 = 0.012000000104308128f * _S7 * _S7;
        var _S9 : i32 = i32(6) + r_0 * i32(4);
        var k_0 : i32 = i32(0);
        loop
        {
            if((k_0 < _S9))
            {
            }
            else
            {
                break;
            }
            var a_1 : f32 = 6.2831854820251465f * (f32(k_0) + 0.5f * _S7) / f32(_S9);
            var s_0 : vec3<f32> = lamps_0(p_2 + vec2<f32>(cos(a_1), sin(a_1)) * vec2<f32>(_S8), time_1);
            var w_0 : f32 = exp(- _S7 * 0.44999998807907104f);
            var bloom_1 : vec3<f32> = bloom_0 + s_0 * vec3<f32>(smoothstep(0.80000001192092896f, 1.6000000238418579f, dot(s_0, vec3<f32>(0.2125999927520752f, 0.71520000696182251f, 0.072200000286102295f)))) * vec3<f32>(w_0);
            var wsum_1 : f32 = wsum_0 + w_0;
            k_0 = k_0 + i32(1);
            bloom_0 = bloom_1;
            wsum_0 = wsum_1;
        }
        r_0 = r_0 + i32(1);
    }
    return vec4<f32>(gammaOut_0(tonemap_0(base_0 + bloom_0 / vec3<f32>(wsum_0) * vec3<f32>(2.2000000476837158f))), 1.0f);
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

